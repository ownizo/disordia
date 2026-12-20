// Quotes and checkout for the website comparator (src/components/widget-slot.tsx), through the HelloSafe Atlas API.
//
// 1. POST /api/quote    → live offers for one trip, drawn in Disordia's own design. The trip parameters are kept for
//                          6 hours under a random key (Netlify Blobs store "disordia-web-quotes", pruned hourly by
//                          netlify/functions/prune-web-quotes.mts).
// 2. POST /api/checkout → creates the HelloSafe purchase link for the chosen offer (clickRef web:<campaign>:<random>, so the
//                          sale is attributed to the site and the page) and returns it with embed=1, to open in a window.
// No personal data passes through Disordia: the traveller enters their details and pays on the HelloSafe checkout.
import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";
import { atlas } from "@/lib/atlas/client.server";
import { atlasKeyId } from "@/lib/atlas/credentials.server";
import { isIntent } from "@/lib/intents";

export const WEB_QUOTES_STORE = "disordia-web-quotes";
export const WEB_QUOTES_TTL_MS = 6 * 60 * 60 * 1000;
const store = () => getStore({ name: WEB_QUOTES_STORE, consistency: "strong" });

/** Guarantees shown on each result card, in this order (labels in widget-slot.tsx). */
const CARD_COVER = ["hospitalFeesAbroad", "rapatriationAssistance", "cancelTrip", "suitcaseInsurance", "privateRc"] as const;

/** Price currency by country of residence (otherwise EUR). */
const RESIDENCE_CURRENCY: Record<string, string> = {
  GB: "GBP", US: "USD", CA: "CAD", AU: "AUD", NZ: "NZD", CH: "CHF", LI: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN",
  CZ: "CZK", HU: "HUF", RO: "RON", BG: "BGN", SG: "SGD", HK: "HKD", JP: "JPY", IN: "INR", BR: "BRL", MX: "MXN", ZA: "ZAR",
  AE: "AED", IL: "ILS", TR: "TRY",
};
const LANGS = ["en", "es", "fr"];

type Json = Record<string, any>;
type WebSession = {
  createdAt: number;
  sessionId: string;
  trip: Json;
  language: string;
  campaign: string;
  offerIds: number[];
  links?: Record<string, string>;
};

export class QuoteInputError extends Error {
  constructor(public readonly field: string) {
    super(`invalid ${field}`);
  }
}
export class QuoteServiceError extends Error {
  constructor(public readonly status: number, code: string) {
    super(code);
  }
}

const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const code = (v: unknown) => (typeof v === "string" ? v.trim().toUpperCase() : "");
const isCountry = (c: string) => /^[A-Z]{2}$/.test(c);
export const isWebKey = (k: unknown): k is string => typeof k === "string" && /^[a-z0-9]{12}$/.test(k);
const newKey = () => {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(12), (b) => alphabet[b % alphabet.length]).join("");
};

export function buildTrip(a: Json): { trip: Json; language: string; campaign: string } {
  const residence = code(a.residence);
  if (!isCountry(residence)) throw new QuoteInputError("residence");
  const destinations = [...new Set((Array.isArray(a.destinations) ? a.destinations : []).slice(0, 20).map(code))];
  if (!destinations.length || destinations.some((c) => !isCountry(c))) throw new QuoteInputError("destinations");
  const today = new Date().toISOString().slice(0, 10);
  if (!isDate(a.start) || a.start < today) throw new QuoteInputError("start");
  if (!isDate(a.end) || a.end < a.start) throw new QuoteInputError("end");
  const ages: number[] = Array.isArray(a.ages) ? a.ages.map(Number) : [];
  if (!ages.length || ages.length > 10 || ages.some((n) => !Number.isInteger(n) || n < 0 || n > 120)) throw new QuoteInputError("ages");
  const intent = isIntent(a.intent) ? a.intent : "forTourism";
  const cancellation = !!a.cancellation || intent === "cancellation";
  const tripCost = Number(a.tripCost);
  if (cancellation && !(Number.isFinite(tripCost) && tripCost > 0)) throw new QuoteInputError("tripCost");
  const trip: Json = {
    intent,
    startDate: a.start,
    endDate: a.end,
    countryResidence: residence,
    arrivalCountries: destinations,
    travellers: ages.map((age) => ({ age })),
    currency: RESIDENCE_CURRENCY[residence] ?? "EUR",
    shouldCoverCancellation: cancellation,
    shouldCoverExtremeSports: !!a.extreme,
    isAnnual: intent === "annual",
  };
  if (cancellation) trip.tripPrice = Math.round(tripCost);
  const language = LANGS.includes(a.lang) ? a.lang : "en";
  const campaign = typeof a.campaign === "string" ? a.campaign.replace(/[^A-Za-z0-9._-]/g, "").slice(0, 80) : "site";
  return { trip, language, campaign: campaign || "site" };
}

function cardOffer(o: Json) {
  const cover: Json = {};
  for (const slug of CARD_COVER) {
    const g = o.guarantees?.[slug];
    if (g && g.state && !["not_available", "not_covered", "excluded"].includes(g.state)) cover[slug] = { state: g.state, value: g.value, franchise: g.franchise };
  }
  const m = o.guarantees?.hospitalFeesAbroad;
  return {
    id: o.id as number,
    rank: o.position ?? 999,
    insurer: o.insurer?.name ?? "",
    name: o.name ?? o.plan ?? "",
    price: { amount: o.price.amount, currency: o.price.currency, is_starting_price: !!o.price.isStartingPrice },
    coverCurrency: o.guaranteeCurrency,
    medical: m?.state === "value" && typeof m.value === "number" ? m.value : m?.state === "actual_costs" || m?.state === "unlimited" ? Number.MAX_SAFE_INTEGER : 0,
    cover,
    documents: { ipid: o.documents?.ipidUrl ?? undefined, terms: o.documents?.cgvUrl ?? undefined },
  };
}
export type CardOffer = ReturnType<typeof cardOffer>;

export async function webQuote(input: Json) {
  const { trip, language, campaign } = buildTrip(input);
  if (!atlasKeyId) throw new QuoteServiceError(503, "NOT_CONFIGURED");
  const { status, data } = await atlas<Json>("POST", "/api/v1/travel/quotes", { trip, language });
  if (status === 400) throw new QuoteInputError("trip");
  if (status >= 300 || data?.ok === false || !data?.sessionId) throw new QuoteServiceError(status, String(data?.error?.code ?? data?.code ?? data?.error ?? `HTTP_${status}`));
  const offers = ((data.offers ?? []) as Json[]).filter((o) => o?.price && typeof o.price.amount === "number").sort((a, b) => (a.position ?? 999) - (b.position ?? 999));
  const key = newKey();
  if (offers.length) {
    try {
      await store().setJSON(key, { createdAt: Date.now(), sessionId: data.sessionId, trip, language, campaign, offerIds: offers.map((o) => o.id) } satisfies WebSession);
    } catch (e) {
      console.error("[quote] store unavailable", (e as Error).message);
    }
  }
  return { key, expiresAt: data.quote?.expiresAt ?? null, offers: offers.map(cardOffer) };
}

/** HelloSafe checkout for one offer of a quote made on the site; null when the quote has expired (6 hours). */
export async function webCheckout(key: string, offerId: number): Promise<{ url: string; embedUrl: string } | null> {
  let s: WebSession | null = null;
  try {
    s = (await store().get(key, { type: "json" })) as WebSession | null;
  } catch (e) {
    console.error("[checkout] store unavailable", (e as Error).message);
  }
  if (!s || Date.now() - s.createdAt > WEB_QUOTES_TTL_MS || !s.offerIds.includes(offerId)) return null;
  const cached = s.links?.[String(offerId)];
  if (cached) return { url: cached, embedUrl: await embedUrl(cached) };
  const clickRef = `web:${s.campaign}:${randomBytes(6).toString("hex")}`.slice(0, 200);
  const linkCode = process.env.ATLAS_LINK_CODE?.trim();
  const body: Json = { sessionId: s.sessionId, trip: s.trip, offerId, language: s.language, clickRef, ...(linkCode ? { linkCode } : {}) };
  let res = await atlas<Json>("POST", "/api/v1/travel/links", body);
  // A wrong link code must never stop a purchase: retry without it.
  if (linkCode && res.status >= 400 && /LINK_NOT_FOUND|BAD_LINK_CODE/.test(String(res.data?.error?.code ?? res.data?.code ?? res.data?.error ?? ""))) {
    delete body.linkCode;
    res = await atlas<Json>("POST", "/api/v1/travel/links", body);
  }
  if (res.status >= 300 || typeof res.data?.url !== "string") throw new QuoteServiceError(res.status, String(res.data?.error?.code ?? res.data?.code ?? "NO_URL"));
  const url: string = res.data.url;
  try {
    await store().setJSON(key, { ...s, links: { ...(s.links ?? {}), [String(offerId)]: url } } satisfies WebSession);
  } catch {
    /* the link works anyway */
  }
  return { url, embedUrl: await embedUrl(url) };
}

/**
 * The Atlas link (atlas.hellosafe.com/r/…) counts the click and redirects to the HelloSafe checkout, dropping unknown
 * parameters. Follow the redirects here (HelloSafe hosts only) so that embed=1 reaches the checkout page itself.
 */
async function embedUrl(url: string): Promise<string> {
  let current = url;
  try {
    for (let hop = 0; hop < 4; hop++) {
      if (new URL(current).hostname !== "atlas.hellosafe.com") break;
      const res = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(5000), headers: { "user-agent": "Mozilla/5.0 (Disordia checkout)" } });
      const next = res.headers.get("location");
      if (!next || res.status < 300 || res.status >= 400) break;
      current = new URL(next, current).toString();
    }
  } catch (e) {
    console.error("[checkout] redirect not resolved", (e as Error).message);
    current = url;
  }
  try {
    const u = new URL(current);
    u.searchParams.set("embed", "1");
    return u.toString();
  } catch {
    return current;
  }
}
