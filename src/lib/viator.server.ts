// Viator Partner API v2 (affiliate). Server-only: the key never reaches the browser.
// Env (Netlify, scope Functions): VIATOR_API_KEY, optional VIATOR_API_BASE_URL.
import { env } from "@/lib/env.server";

const DEFAULT_BASE = "https://api.viator.com/partner";

export class ViatorError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export function viatorConfigured(): boolean {
  return Boolean(env("VIATOR_API_KEY"));
}

export async function viator<T>(
  path: string,
  init: { method?: "GET" | "POST"; body?: unknown; lang?: string } = {},
): Promise<T> {
  const key = env("VIATOR_API_KEY");
  if (!key) throw new ViatorError("Viator API key is not configured", 503);
  const base = (env("VIATOR_API_BASE_URL") ?? DEFAULT_BASE).replace(/\/$/, "");
  const res = await fetch(`${base}${path}`, {
    method: init.method ?? "GET",
    headers: {
      "exp-api-key": key,
      Accept: "application/json;version=2.0",
      "Accept-Language": init.lang ?? "en",
      "Accept-Encoding": "gzip",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(`[viator] ${init.method ?? "GET"} ${path} -> ${res.status} ${text.slice(0, 300)}`);
    throw new ViatorError(`Viator responded ${res.status}`, res.status);
  }
  return (await res.json()) as T;
}

/* ---------- Types (only the fields we use) ---------- */

type ImageVariant = { url: string; width: number; height: number };
type RawImage = { isCover?: boolean; caption?: string; variants?: ImageVariant[] };
type RawReviews = { totalReviews?: number; combinedAverageRating?: number };
type RawDuration = {
  fixedDurationInMinutes?: number;
  variableDurationFromMinutes?: number;
  variableDurationToMinutes?: number;
  unstructuredDuration?: string;
};

type RawSummary = {
  productCode: string;
  title: string;
  description?: string;
  images?: RawImage[];
  reviews?: RawReviews;
  duration?: RawDuration;
  pricing?: { summary?: { fromPrice?: number; fromPriceBeforeDiscount?: number }; currency?: string };
  productUrl?: string;
  flags?: string[];
  destinations?: { ref: string; primary?: boolean }[];
};

export type ExperienceCard = {
  code: string;
  title: string;
  localTitle?: string;
  blurb: string;
  image: string | null;
  rating: number | null;
  reviews: number;
  duration: string | null;
  price: number | null;
  priceBefore: number | null;
  currency: string;
  url: string | null;
  flags: string[];
};

export type Destination = { id: string; name: string; type: string; parentId: string | null; path: string };

/* ---------- Mappers ---------- */

function pickImage(images: RawImage[] | undefined, minWidth: number): string | null {
  if (!images?.length) return null;
  const img = images.find((i) => i.isCover) ?? images[0];
  const variants = [...(img.variants ?? [])].sort((a, b) => a.width - b.width);
  return (variants.find((v) => v.width >= minWidth) ?? variants[variants.length - 1])?.url ?? null;
}

export function formatDuration(d: RawDuration | undefined): string | null {
  if (!d) return null;
  const fmt = (m: number) => (m >= 1440 ? `${Math.round(m / 1440)} day${m >= 2880 ? "s" : ""}` : m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m}m`);
  if (d.fixedDurationInMinutes) return fmt(d.fixedDurationInMinutes);
  if (d.variableDurationFromMinutes && d.variableDurationToMinutes) return `${fmt(d.variableDurationFromMinutes)} to ${fmt(d.variableDurationToMinutes)}`;
  if (d.variableDurationFromMinutes) return `${fmt(d.variableDurationFromMinutes)}+`;
  return d.unstructuredDuration ?? null;
}

/** Every Viator link we hand out must carry our partner id and medium. The API adds them; this is the safety net. */
export function partnerUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" || !/(^|\.)viator\.com$/.test(u.hostname)) return null;
    for (const [k, v] of [["pid", "P00338393"], ["mcid", "42383"], ["medium", "api"]]) if (!u.searchParams.get(k)) u.searchParams.set(k, v);
    return u.toString();
  } catch {
    return null;
  }
}

const stripTags = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export function toCard(p: RawSummary, currency: string): ExperienceCard {
  const desc = stripTags(p.description ?? "");
  return {
    code: p.productCode,
    title: p.title,
    blurb: desc.length > 180 ? `${desc.slice(0, 177).replace(/\s\S*$/, "")}…` : desc,
    image: pickImage(p.images, 480),
    rating: p.reviews?.combinedAverageRating ? Math.round(p.reviews.combinedAverageRating * 10) / 10 : null,
    reviews: p.reviews?.totalReviews ?? 0,
    duration: formatDuration(p.duration),
    price: p.pricing?.summary?.fromPrice ?? null,
    priceBefore: p.pricing?.summary?.fromPriceBeforeDiscount ?? null,
    currency: p.pricing?.currency ?? currency,
    url: partnerUrl(p.productUrl),
    flags: p.flags ?? [],
  };
}

/* ---------- Destinations (cached in memory for 12 h per instance) ---------- */

type RawDestination = { destinationId: number; name: string; type: string; parentDestinationId?: number; lookupId?: string };
let destCache: { at: number; list: Destination[] } | null = null;

export async function destinations(): Promise<Destination[]> {
  if (destCache && Date.now() - destCache.at < 12 * 3600_000) return destCache.list;
  const data = await viator<{ destinations: RawDestination[] }>("/destinations");
  const byId = new Map(data.destinations.map((d) => [d.destinationId, d]));
  const path = (d: RawDestination) => {
    const names: string[] = [];
    let cur: RawDestination | undefined = d;
    let guard = 0;
    while (cur && guard++ < 8) {
      names.push(cur.name);
      cur = cur.parentDestinationId && cur.parentDestinationId !== cur.destinationId ? byId.get(cur.parentDestinationId) : undefined;
    }
    // City, Country (skip the continent / region levels when deep)
    return names.length > 2 ? `${names[0]}, ${names[names.length - 2]}` : names.join(", ");
  };
  const list = data.destinations.map((d) => ({
    id: String(d.destinationId),
    name: d.name,
    type: d.type,
    parentId: d.parentDestinationId ? String(d.parentDestinationId) : null,
    path: path(d),
  }));
  destCache = { at: Date.now(), list };
  return list;
}

/* ---------- Product search ---------- */

export const SORTS = {
  recommended: { sort: "DEFAULT" },
  rating: { sort: "TRAVELER_RATING", order: "DESCENDING" },
  "price-asc": { sort: "PRICE", order: "ASCENDING" },
  "price-desc": { sort: "PRICE", order: "DESCENDING" },
  "duration-asc": { sort: "ITINERARY_DURATION", order: "ASCENDING" },
  newest: { sort: "DATE_ADDED", order: "DESCENDING" },
} as const;
export type SortKey = keyof typeof SORTS;

export const FLAGS = ["FREE_CANCELLATION", "SKIP_THE_LINE", "PRIVATE_TOUR", "SPECIAL_OFFER", "LIKELY_TO_SELL_OUT", "NEW_ON_VIATOR"] as const;

export type SearchInput = {
  destination: string;
  sort: SortKey;
  flags: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  maxDuration?: number;
  startDate?: string;
  endDate?: string;
  tag?: number;
  page: number;
  perPage: number;
  currency: string;
  lang?: string;
};

export async function searchProducts(input: SearchInput): Promise<{ total: number; items: ExperienceCard[] }> {
  const filtering: Record<string, unknown> = { destination: input.destination };
  if (input.flags.length) filtering.flags = input.flags;
  if (input.minPrice != null) filtering.lowestPrice = input.minPrice;
  if (input.maxPrice != null) filtering.highestPrice = input.maxPrice;
  if (input.minRating) filtering.rating = { from: input.minRating, to: 5 };
  if (input.maxDuration) filtering.durationInMinutes = { from: 0, to: input.maxDuration };
  if (input.startDate) filtering.startDate = input.startDate;
  if (input.endDate) filtering.endDate = input.endDate;
  if (input.tag) filtering.tags = [input.tag];
  const data = await viator<{ products?: RawSummary[]; totalCount?: number }>("/products/search", {
    method: "POST",
    lang: input.lang,
    body: {
      filtering,
      sorting: SORTS[input.sort],
      pagination: { start: (input.page - 1) * input.perPage + 1, count: input.perPage },
      currency: input.currency,
    },
  });
  return { total: data.totalCount ?? 0, items: (data.products ?? []).map((p) => toCard(p, input.currency)) };
}

/* ---------- Free text (products + destinations) ---------- */

/** Spanish titles for a page of results. Ours stay in English when Viator has no translation or does not answer. */
async function withLocalTitles(items: ExperienceCard[], lang: string): Promise<ExperienceCard[]> {
  if (lang === "en" || !items.length) return items;
  try {
    const list = await viator<RawSummary[]>("/products/bulk", { method: "POST", lang, body: { productCodes: items.map((i) => i.code) } });
    const titles = new Map(list.map((p) => [p.productCode, p.title]));
    return items.map((i) => ({ ...i, localTitle: titles.get(i.code) ?? i.title }));
  } catch {
    return items;
  }
}

export async function freeText(term: string, currency: string, page: number, perPage: number, lang = "en") {
  const data = await viator<{
    products?: { totalCount?: number; results?: RawSummary[] };
    destinations?: { totalCount?: number; results?: { id: number | string; name: string; parentDestinationName?: string }[] };
  }>("/search/freetext", {
    method: "POST",
    body: {
      searchTerm: term,
      searchTypes: [
        { searchType: "PRODUCTS", pagination: { start: (page - 1) * perPage + 1, count: perPage } },
        { searchType: "DESTINATIONS", pagination: { start: 1, count: 6 } },
      ],
      currency,
    },
  });
  return {
    total: data.products?.totalCount ?? 0,
    items: await withLocalTitles((data.products?.results ?? []).map((p) => toCard(p, currency)), lang),
    destinations: (data.destinations?.results ?? []).map((d) => ({
      id: String(d.id),
      name: d.name,
      path: d.parentDestinationName ? `${d.name}, ${d.parentDestinationName}` : d.name,
    })),
  };
}

/* ---------- Product detail ---------- */

type RawProduct = RawSummary & {
  status?: string;
  inclusions?: { otherDescription?: string; typeDescription?: string; description?: string }[];
  exclusions?: { otherDescription?: string; typeDescription?: string; description?: string }[];
  additionalInfo?: { description?: string }[];
  cancellationPolicy?: { description?: string; type?: string };
  itinerary?: { duration?: RawDuration; itineraryType?: string };
  logistics?: {
    start?: { description?: string; location?: { ref?: string } }[];
    travelerPickup?: { additionalInfo?: string; pickupOptionType?: string };
  };
  ticketInfo?: { ticketTypeDescription?: string };
  pricingInfo?: { type?: string; ageBands?: { ageBand: string; startAge?: number; endAge?: number; minTravelersPerBooking?: number; maxTravelersPerBooking?: number }[] };
  productOptions?: { productOptionCode: string; title?: string; description?: string }[];
  languageGuides?: { language?: string; type?: string }[];
};

export type ExperienceDetail = ExperienceCard & {
  description: string;
  images: string[];
  inclusions: string[];
  exclusions: string[];
  info: string[];
  cancellation: string | null;
  meetingPoint: string | null;
  pickup: string | null;
  ticket: string | null;
  perPerson: boolean;
  languages: string[];
  ageBands: AgeBand[];
  options: ProductOption[];
};

const itemText = (i: { otherDescription?: string; typeDescription?: string; description?: string }) =>
  stripTags(i.otherDescription || i.description || i.typeDescription || "");

/** Rate from one currency to another via Viator's /exchange-rates, cached 6 h. Null if unavailable. */
const rateCache = new Map<string, { at: number; rate: number }>();
async function exchangeRate(from: string, to: string): Promise<number | null> {
  if (from === to) return 1;
  const key = `${from}>${to}`;
  const hit = rateCache.get(key);
  if (hit && Date.now() - hit.at < 6 * 3600_000) return hit.rate;
  try {
    const data = await viator<{ rates?: { sourceCurrency: string; targetCurrency: string; rate: number }[] }>("/exchange-rates", {
      method: "POST",
      body: { sourceCurrencies: [from], targetCurrencies: [to] },
    });
    const rate = data.rates?.find((r) => r.sourceCurrency === from && r.targetCurrency === to)?.rate;
    if (!rate || !Number.isFinite(rate)) return null;
    rateCache.set(key, { at: Date.now(), rate });
    return rate;
  } catch {
    return null;
  }
}

/** `campaign` comes back inside productUrl, so Viator's reports show which page sold the booking. */
export async function productDetail(code: string, wanted: string, campaign?: string, lang = "en"): Promise<ExperienceDetail> {
  const p = await viator<RawProduct>(`/products/${encodeURIComponent(code)}${campaign ? `?campaign-value=${encodeURIComponent(campaign)}` : ""}`, { lang });
  // Schedules give the "from" price in the supplier's currency; convert it to the visitor's.
  let price: { fromPrice?: number; fromPriceBeforeDiscount?: number } | undefined;
  let currency = wanted;
  try {
    const sched = await viator<{ summary?: { fromPrice?: number }; currency?: string }>(`/availability/schedules/${encodeURIComponent(code)}`);
    const supplier = sched.currency ?? wanted;
    const from = sched.summary?.fromPrice;
    if (from != null) {
      const rate = await exchangeRate(supplier, wanted);
      if (rate != null) price = { fromPrice: Math.round(from * rate * 100) / 100 };
      else {
        price = { fromPrice: from };
        currency = supplier;
      }
    }
  } catch {
    /* price stays unknown, the Viator page shows it */
  }
  const card = toCard({ ...p, duration: p.itinerary?.duration ?? p.duration, pricing: price ? { summary: price, currency } : undefined }, currency);
  const images = (p.images ?? [])
    .map((img) => {
      const v = [...(img.variants ?? [])].sort((a, b) => a.width - b.width);
      return (v.find((x) => x.width >= 900) ?? v[v.length - 1])?.url;
    })
    .filter((u): u is string => Boolean(u))
    .slice(0, 12);
  const langs = [...new Set((p.languageGuides ?? []).map((l) => l.language).filter((l): l is string => Boolean(l)))];
  return {
    ...card,
    description: stripTags(p.description ?? ""),
    images,
    inclusions: (p.inclusions ?? []).map(itemText).filter(Boolean),
    exclusions: (p.exclusions ?? []).map(itemText).filter(Boolean),
    info: (p.additionalInfo ?? []).map((i) => stripTags(i.description ?? "")).filter(Boolean).slice(0, 10),
    cancellation: p.cancellationPolicy?.description ? stripTags(p.cancellationPolicy.description) : null,
    meetingPoint: p.logistics?.start?.map((s) => stripTags(s.description ?? "")).filter(Boolean)[0] ?? null,
    pickup: p.logistics?.travelerPickup?.additionalInfo ? stripTags(p.logistics.travelerPickup.additionalInfo) : null,
    ticket: p.ticketInfo?.ticketTypeDescription ?? null,
    perPerson: p.pricingInfo?.type !== "UNIT",
    languages: langs,
    ageBands: (p.pricingInfo?.ageBands ?? []).map((a) => ({ band: a.ageBand, startAge: a.startAge ?? null, endAge: a.endAge ?? null, min: a.minTravelersPerBooking ?? 0, max: a.maxTravelersPerBooking ?? 15 })),
    options: (p.productOptions ?? []).map((o) => ({ code: o.productOptionCode, title: stripTags(o.title ?? ''), description: stripTags(o.description ?? '') })),
  };
}

export const CURRENCIES = ["EUR", "USD", "GBP", "AUD", "CAD", "NZD", "CHF", "DKK", "NOK", "SEK", "BRL", "MXN", "JPY", "INR", "ZAR", "HKD", "TWD"] as const;
export function safeCurrency(c: unknown): string {
  return typeof c === "string" && (CURRENCIES as readonly string[]).includes(c) ? c : "EUR";
}

/* ---------- Availability calendar, exact price for a date, traveller reviews (Full Access) ---------- */

export type AgeBand = { band: string; startAge: number | null; endAge: number | null; min: number; max: number };
export type ProductOption = { code: string; title: string; description: string };

type Season = {
    startDate: string;
    endDate?: string;
    pricingRecords?: { daysOfWeek?: string[]; timedEntries?: { startTime: string; unavailableDates?: { date: string }[] }[]; unavailableDates?: { date: string }[] }[];
};
const DOW = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Bookable dates (next `days` days) from the product's availability schedules. */
export async function availableDates(code: string, days = 240): Promise<string[]> {
    const data = await viator<{ bookableItems?: { seasons?: Season[] }[] }>(`/availability/schedules/${encodeURIComponent(code)}`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const limit = new Date(today.getTime() + days * 86400_000);
    const out = new Set<string>();
    for (const item of data.bookableItems ?? []) {
        for (const season of item.seasons ?? []) {
            const start = new Date(`${season.startDate}T00:00:00Z`);
            const end = season.endDate ? new Date(`${season.endDate}T00:00:00Z`) : limit;
            for (const rec of season.pricingRecords ?? []) {
                const dows = new Set(rec.daysOfWeek ?? DOW);
                const closed = new Set((rec.unavailableDates ?? []).map((u) => u.date));
                for (let d = new Date(Math.max(start.getTime(), today.getTime())); d <= end && d <= limit; d = new Date(d.getTime() + 86400_000)) {
                    const day = iso(d);
                    if (out.has(day) || closed.has(day) || !dows.has(DOW[d.getUTCDay()])) continue;
                    const entries = rec.timedEntries ?? [];
                    // Timed products: the day is bookable when at least one start time is not blocked.
                    if (!entries.length || entries.some((e) => !(e.unavailableDates ?? []).some((u) => u.date === day))) out.add(day);
                }
            }
        }
    }
    return [...out].sort();
}

export type OptionPrice = {
    optionCode: string;
    startTime: string | null;
    available: boolean;
    reason: string | null;
    total: number | null;
    totalBefore: number | null;
    remaining: number | null;
};

/** Exact price and availability for one date and one group of travellers. */
export async function checkAvailability(code: string, date: string, pax: { band: string; count: number }[], currency: string): Promise<{ currency: string; items: OptionPrice[] }> {
    type Price = { recommendedRetailPrice?: number };
    const data = await viator<{
        currency?: string;
        bookableItems?: {
            productOptionCode?: string;
            startTime?: string;
            available?: boolean;
            unavailableReason?: string;
            capacity?: { remainingCapacity?: number };
            totalPrice?: { price?: Price; priceBeforeDiscount?: Price };
        }[];
    }>('/availability/check', {
        method: 'POST',
        body: { productCode: code, travelDate: date, currency, paxMix: pax.filter((p) => p.count > 0).map((p) => ({ ageBand: p.band, numberOfTravelers: p.count })) }
    });
    const items = (data.bookableItems ?? []).map((b) => ({
        optionCode: b.productOptionCode ?? '',
        startTime: b.startTime ?? null,
        available: b.available === true,
        reason: b.unavailableReason ?? null,
        total: b.totalPrice?.price?.recommendedRetailPrice ?? null,
        totalBefore: b.totalPrice?.priceBeforeDiscount?.recommendedRetailPrice ?? null,
        remaining: b.capacity?.remainingCapacity ?? null
    }));
    items.sort((a, b) => Number(b.available) - Number(a.available) || (a.startTime ?? '').localeCompare(b.startTime ?? ''));
    return { currency: data.currency ?? currency, items };
}

export type Review = { rating: number; title: string; text: string; author: string; date: string; provider: string; photos: string[]; translated: boolean };

/** Traveller reviews and photos. Not cached and not stored: always the latest Viator response (Viator rules). */
export async function productReviews(code: string, lang: string, start: number, count: number): Promise<{ total: number; counts: Record<string, number>; reviews: Review[] }> {
    const data = await viator<{
        reviews?: { rating?: number; title?: string; text?: string; userName?: string; publishedDate?: string; provider?: string; machineTranslated?: boolean; photosInfo?: { photoVersions?: { width: number; url: string }[] }[] }[];
        totalReviewsSummary?: { totalReviews?: number; reviewCountTotals?: { rating: number; count: number }[] };
        filteredReviewsSummary?: { totalReviews?: number };
    }>('/reviews/product', {
        method: 'POST',
        lang,
        body: { productCode: code, provider: 'ALL', start, count, sortBy: 'MOST_RECENT', reviewsForNonPrimaryLocale: true, showMachineTranslated: true }
    });
    const pickPhoto = (v: { width: number; url: string }[] = []) => [...v].sort((a, b) => a.width - b.width).find((x) => x.width >= 300)?.url ?? v[v.length - 1]?.url;
    return {
        total: data.filteredReviewsSummary?.totalReviews ?? data.totalReviewsSummary?.totalReviews ?? 0,
        counts: Object.fromEntries((data.totalReviewsSummary?.reviewCountTotals ?? []).map((c) => [String(c.rating), c.count])),
        reviews: (data.reviews ?? []).map((r) => ({
            rating: r.rating ?? 0,
            title: r.title ?? '',
            text: (r.text ?? '').replace(/<[^>]+>/g, ' ').trim(),
            author: r.userName ?? '',
            date: (r.publishedDate ?? '').slice(0, 10),
            provider: r.provider ?? '',
            photos: (r.photosInfo ?? []).map((p) => pickPhoto(p.photoVersions)).filter((u): u is string => Boolean(u)).slice(0, 6),
            translated: r.machineTranslated === true
        }))
    };
}
