import { atlas } from "@/lib/atlas/client.server";
import { destinations, freeText, productDetail, safeCurrency, searchProducts, viatorConfigured, type SortKey } from "@/lib/viator.server";

// Public, hosted MCP for disordia.com (Streamable HTTP, stateless, JSON responses).
// The Atlas keys stay on Netlify. Only traveller-facing tools are exposed here:
// key status and credited sales stay in the local stdio server (mcp/server.mjs).

export const SERVER_INFO = { name: "disordia-atlas", title: "Disordia Atlas", version: "1.3.0" };
const PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
// HelloSafe tracking link code. Only sent when ATLAS_LINK_CODE is set: an unknown code makes
// HelloSafe answer LINK_NOT_FOUND, so a rejected code is retried without it.
const LINK_CODE = process.env.ATLAS_LINK_CODE?.trim() || null;

const INSTRUCTIONS =
  "Disordia helps independent travellers, friends, solo travellers, backpackers and young adults discover tours, tickets, food experiences, adventures, day trips and airport transfers through Viator. For experience or transfer requests use search_experiences first: provide the destination and an activity keyword (for transfers, airport transfer plus the airport or city when known). Ask about preferences and dates only as needed; use get_experience for product details, meeting/pickup and booking links. Show returned prices as from-prices, distinguish per-person/group pricing when available and never invent availability, a reservation or a price. The traveller books and pays on Viator, which handles tickets, changes and refunds; Disordia may earn a commission. For budget or cancellation filters on keyword searches, results may cover only the returned sample. Travel insurance is an optional, separate complement: only suggest it when relevant, including checking activity exclusions or prepaid costs before booking. If the traveller specifically asks for insurance, use quote_trip directly with exact ages, dates and residence, then create_purchase_link only when they want to buy. HelloSafe SAS (ORIAS 21008038) sells the policy; Disordia is a marketing platform, not an insurer or intermediary. Never promise cover; check contractual terms. Any eligible adult or other traveller may use the tools; exact ages determine eligibility. Reply in English, Spanish or French according to the traveller. Bookings: https://disordia.com/experiences, https://disordia.com/es/experiencias, https://disordia.com/fr/activites. Transfer landing pages: https://disordia.com/transfers, https://disordia.com/es/traslados, https://disordia.com/fr/transferts. Never state that insurance is included or required for an activity unless the supplier explicitly says so.";

const INTENTS = [
  "forTourism",
  "schengenArea",
  "annual",
  "studyInternship",
  "whv",
  "cruise",
  "digitalNomad",
  "expat",
  "groupTravel",
  "humanitarian",
  "auPair",
  "cancellation",
];

const iso2 = { type: "string", pattern: "^[A-Za-z]{2}$" };
const date = { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" };

const tripSchema = {
  type: "object",
  description: "The trip to price. Dates are YYYY-MM-DD. Countries are ISO 3166-1 alpha-2.",
  properties: {
    intent: { type: "string", enum: INTENTS },
    startDate: date,
    endDate: date,
    countryResidence: { ...iso2, description: "Traveller's country of residence, e.g. PT or US" },
    stateResidence: { type: "string", description: "Required for US residents: two-letter state code, e.g. TX or NY" },
    arrivalCountries: { type: "array", items: iso2, minItems: 1, maxItems: 10 },
    travellers: {
      type: "array",
      minItems: 1,
      maxItems: 10,
      items: { type: "object", properties: { age: { type: "number", minimum: 0, maximum: 110 } }, required: ["age"] },
    },
    tripPrice: { type: "number", minimum: 0 },
    tripBoughtDate: date,
    currency: { type: "string", pattern: "^[A-Za-z]{3}$" },
    shouldCoverCancellation: { type: "boolean" },
    shouldCoverExtremeSports: { type: "boolean" },
    isAnnual: { type: "boolean" },
  },
  required: ["intent", "startDate", "endDate", "countryResidence", "arrivalCountries", "travellers"],
};

const TOOL_CATALOGUE = [
  {
    name: "quote_trip",
    title: "Compare optional travel insurance",
    description:
      "Optional standalone comparison: price one trip against the HelloSafe travel insurance catalogue (40+ insurers). Read-only: nothing is sold. Returns the cheapest offers and a sessionId for create_purchase_link. Disordia is not the insurer.",
    inputSchema: {
      type: "object",
      properties: {
        trip: tripSchema,
        language: { type: "string", description: "Offer language, default en" },
        sessionId: { type: "string", description: "Echo a previous sessionId to keep the same traveller" },
      },
      required: ["trip"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "create_purchase_link",
    title: "Open travel insurance checkout",
    description:
      "Create a HelloSafe checkout link for a quoted trip. Call it only when the traveller wants to buy, with the sessionId and the same trip from quote_trip. Payment and the contract happen on HelloSafe.",
    inputSchema: {
      type: "object",
      properties: {
        sessionId: { type: "string" },
        trip: tripSchema,
        offerId: { type: "number", description: "offerId from quote_trip. Omit to show the whole list." },
        language: { type: "string" },
      },
      required: ["sessionId", "trip"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "coach_cards",
    title: "Bank cards with travel cover",
    description: "Bank cards whose built-in travel cover HelloSafe can compare, for a residence country. Use the catalogueId in coach_bilan.",
    inputSchema: { type: "object", properties: { country: { ...iso2, description: "ISO alpha-2, optional" } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "coach_bilan",
    title: "Card cover gaps",
    description:
      "Compare a traveller's bank-card travel cover with the trip and list the gaps, with a quote link. Indicative only: not a policy and not medical advice.",
    inputSchema: {
      type: "object",
      properties: {
        residence: iso2,
        destinations: { type: "array", items: iso2, minItems: 1, maxItems: 10 },
        card: {
          type: "object",
          description: "One of {catalogueId}, {bin}, {bank, network, tier}, {network, tier}, or {none: true}",
        },
        trip: {
          type: "object",
          properties: { friends: { type: "boolean" }, longTrip: { type: "boolean" }, riskyActivity: { type: "boolean" } },
        },
        market: { type: "string", enum: ["fr", "us", "ca", "sg", "my", "universal"] },
      },
      required: ["residence", "destinations"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "search_experiences",
    title: "Find experiences, tours and airport transfers",
    description:
      "Primary Disordia search: discover tours, tickets, food experiences, adventures, classes, day trips and airport transfers through Viator. Read-only. Give a destination name (city, region or country) and optionally a keyword such as 'airport transfer' or 'cooking class'. Returns titles, ratings, duration, from-prices and Viator booking links.",
    inputSchema: {
      type: "object",
      properties: {
        destination: { type: "string", description: "City, region or country, e.g. Lisbon, Bali, Peru" },
        query: { type: "string", description: "Optional keyword, e.g. 'airport transfer', 'food tour', 'skip the line'" },
        sort: { type: "string", enum: ["recommended", "rating", "price-asc", "price-desc", "duration-asc", "newest"] },
        maxPrice: { type: "number", description: "Maximum from-price in the chosen currency" },
        freeCancellationOnly: { type: "boolean" },
        currency: { type: "string", description: "ISO 4217, default EUR (e.g. USD, GBP, AUD)" },
        limit: { type: "number", minimum: 1, maximum: 20, description: "Results to return, default 8" },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "get_experience",
    title: "Experience or transfer details",
    description:
      "Details of one experience or transfer from search_experiences: description, inclusions, meeting point, cancellation policy, from-price and the Viator booking link. Read-only; booking and payment happen on Viator.",
    inputSchema: {
      type: "object",
      properties: {
        productCode: { type: "string", description: "productCode from search_experiences" },
        currency: { type: "string", description: "ISO 4217, default EUR" },
      },
      required: ["productCode"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
] as const;

export const TOOLS = [...TOOL_CATALOGUE.slice(4), ...TOOL_CATALOGUE.slice(0, 4)];

type Args = Record<string, unknown>;
type Guarantee = { state?: string; value?: unknown; franchise?: unknown; franchiseDetails?: unknown };
type Offer = {
  id: number;
  position?: number;
  name?: string | null;
  plan?: string | null;
  insurer?: { name?: string } | null;
  price?: { amount: number; currency: string; isStartingPrice?: boolean; period?: string | null } | null;
  guaranteeCurrency?: string;
  guarantees?: Record<string, Guarantee>;
  highlights?: { included?: string[]; excluded?: string[] };
  documents?: { ipidUrl?: string; cgvUrl?: string };
};

function result(data: unknown, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    ...(isError ? { isError: true } : {}),
  };
}

// Main guarantees with readable labels (same list as the Voyelis MCP).
const KEY_COVER: [string, string][] = [
  ["hospitalFeesAbroad", "Medical expenses abroad"],
  ["rapatriationAssistance", "Repatriation / medical evacuation"],
  ["directBilling", "Direct billing with hospitals"],
  ["assistance247", "24/7 assistance"],
  ["emergencyDental", "Emergency dental"],
  ["cancelTrip", "Trip cancellation"],
  ["cancelAnyReason", "Cancel for any reason"],
  ["stayInterruption", "Trip interruption"],
  ["suitcaseInsurance", "Baggage"],
  ["transportDelay", "Travel delay"],
  ["privateRc", "Personal liability"],
  ["legalAssistance", "Legal assistance"],
  ["preExistingConditions", "Pre-existing conditions"],
  ["pregnancyCover", "Pregnancy"],
  ["extremeSports", "Extreme / adventure sports"],
  ["schengenCertificate", "Schengen visa certificate"],
  ["teleconsultation", "Teleconsultation"],
];
const fmt = (n: unknown) => (typeof n === "number" ? n.toLocaleString("en-US") : String(n));

/** "300,000 EUR (excess 50 EUR)", "included", "actual costs"… or undefined when not covered. */
function coverValue(g: Guarantee | undefined, currency?: string): string | undefined {
  if (!g || typeof g !== "object") return undefined;
  const state = String(g.state ?? "");
  if (!state || state === "not_available" || state === "not_covered" || state === "excluded") return undefined;
  let v = state === "value" && g.value != null
    ? typeof g.value === "number" ? `${fmt(g.value)}${currency ? ` ${currency}` : ""}` : String(g.value)
    : state.replace(/_/g, " ");
  if (g.franchise != null && g.franchise !== "" && g.franchise !== 0) {
    v += ` (excess ${fmt(g.franchise)}${typeof g.franchise === "number" && currency ? ` ${currency}` : ""})`;
  }
  return v;
}

function compactOffer(offer: Offer, fallbackCurrency?: string) {
  const currency = offer.guaranteeCurrency ?? fallbackCurrency;
  const cover: Record<string, string> = {};
  for (const [slug, label] of KEY_COVER) {
    const v = coverValue(offer.guarantees?.[slug], currency);
    if (v) cover[label] = v;
  }
  return {
    offerId: offer.id,
    rank: offer.position ?? null,
    insurer: offer.insurer?.name ?? null,
    name: offer.name ?? null,
    plan: offer.plan ?? null,
    price: offer.price
      ? {
          amount: offer.price.amount,
          currency: offer.price.currency,
          isStartingPrice: offer.price.isStartingPrice ?? false,
          period: offer.price.period ?? null,
        }
      : null,
    coverCurrency: currency ?? null,
    cover,
    included: (offer.highlights?.included ?? []).slice(0, 8),
    excluded: (offer.highlights?.excluded ?? []).slice(0, 8),
    documents: { ipid: offer.documents?.ipidUrl ?? null, terms: offer.documents?.cgvUrl ?? null },
  };
}

const errorOf = (d: Record<string, unknown>): string | null => {
  const e = d.error as { code?: unknown } | string | undefined;
  const code = e && typeof e === "object" ? e.code : (e ?? d.code);
  return code == null ? null : String(code);
};
const isObj = (v: unknown): v is Args => !!v && typeof v === "object" && !Array.isArray(v);

const US_STATES: Record<string, string> = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT",
  delaware: "DE", "district of columbia": "DC", florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL",
  indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD",
  massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT",
  nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY",
  "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA",
  "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT",
  vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY",
};

/** Accepts the small variations agents send (lower-case codes, "Texas" for TX). */
function normaliseTrip(raw: Args): Args {
  const trip: Args = { ...raw };
  if (typeof trip.countryResidence === "string") trip.countryResidence = trip.countryResidence.trim().toUpperCase();
  if (Array.isArray(trip.arrivalCountries)) {
    trip.arrivalCountries = trip.arrivalCountries.map((c) => (typeof c === "string" ? c.trim().toUpperCase() : c));
  }
  if (typeof trip.stateResidence === "string") {
    const st = trip.stateResidence.trim();
    trip.stateResidence = US_STATES[st.toLowerCase()] ?? st.toUpperCase();
  }
  if (typeof trip.currency === "string") trip.currency = trip.currency.trim().toUpperCase();
  return trip;
}

/** What went wrong, without personal data: shape of the trip and Atlas's error code. */
function logFailure(tool: string, detail: Record<string, unknown>) {
  console.log(JSON.stringify({ event: "mcp_tool_failed", tool, ...detail }));
}

const EXP_NOTE =
  "Show each experience's title, rating, duration and from-price as returned, with its bookingUrl as a clickable link. Booking, payment, tickets, changes and refunds happen on Viator (a Tripadvisor company), not Disordia. Prices are from-prices and can change by date. Browse more at https://disordia.com/experiences.";

async function experienceTool(name: string, args: Args) {
  if (!viatorConfigured()) return result({ error: "Experiences are not available right now. Send the traveller to https://disordia.com/experiences." }, true);
  const currency = safeCurrency(typeof args.currency === "string" ? args.currency.trim().toUpperCase() : "EUR");

  if (name === "get_experience") {
    const code = typeof args.productCode === "string" ? args.productCode.trim() : "";
    if (!/^[A-Za-z0-9_-]{2,40}$/.test(code)) return result({ error: "productCode from search_experiences is required" }, true);
    const p = await productDetail(code, currency);
    return result({
      productCode: p.code,
      title: p.title,
      rating: p.rating,
      reviews: p.reviews,
      duration: p.duration,
      fromPrice: p.price,
      currency: p.currency,
      perPerson: p.perPerson,
      description: p.description.slice(0, 1200),
      inclusions: p.inclusions,
      exclusions: p.exclusions,
      meetingPoint: p.meetingPoint ?? p.pickup,
      cancellation: p.cancellation,
      languages: p.languages,
      bookingUrl: p.url,
      pageUrl: `https://disordia.com/experiences/${encodeURIComponent(p.code)}`,
      note: EXP_NOTE,
    });
  }

  const limit = Math.min(20, Math.max(1, Math.round(Number(args.limit) || 8)));
  const dest = typeof args.destination === "string" ? args.destination.trim().slice(0, 80) : "";
  const query = typeof args.query === "string" ? args.query.trim().slice(0, 80) : "";
  if (!dest && !query) return result({ error: "Give a destination, a query, or both" }, true);

  let destinationMatch: { id: string; name: string; path: string } | null = null;
  if (dest) {
    const norm = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const q = norm(dest);
    const RANK: Record<string, number> = { CITY: 0, TOWN: 1, ISLAND: 2, REGION: 3, NATIONAL_PARK: 4, STATE: 5, PROVINCE: 5, COUNTRY: 6 };
    const list = await destinations();
    destinationMatch =
      list
        .filter((d) => norm(d.name) === q || norm(d.path) === q)
        .sort((a, b) => (RANK[a.type] ?? 4) - (RANK[b.type] ?? 4))[0] ??
      list.filter((d) => norm(d.name).startsWith(q)).sort((a, b) => (RANK[a.type] ?? 4) - (RANK[b.type] ?? 4) || a.name.length - b.name.length)[0] ??
      null;
  }

  const shape = (items: Awaited<ReturnType<typeof searchProducts>>["items"]) =>
    items.slice(0, limit).map((i) => ({
      productCode: i.code,
      title: i.title,
      rating: i.rating,
      reviews: i.reviews,
      duration: i.duration,
      fromPrice: i.price,
      currency: i.currency,
      freeCancellation: i.flags.includes("FREE_CANCELLATION"),
      bookingUrl: i.url,
      pageUrl: `https://disordia.com/experiences/${encodeURIComponent(i.code)}`,
    }));

  // Destination without keyword: filtered catalogue. Otherwise free text ("airport transfer Lisbon").
  if (destinationMatch && !query) {
    const sort = (typeof args.sort === "string" && ["recommended", "rating", "price-asc", "price-desc", "duration-asc", "newest"].includes(args.sort) ? args.sort : "recommended") as SortKey;
    const res = await searchProducts({
      destination: destinationMatch.id,
      sort,
      flags: args.freeCancellationOnly === true ? ["FREE_CANCELLATION"] : [],
      maxPrice: Number.isFinite(Number(args.maxPrice)) && Number(args.maxPrice) > 0 ? Number(args.maxPrice) : undefined,
      page: 1,
      perPage: Math.max(limit, 10),
      currency,
    });
    return result({
      destination: destinationMatch.path,
      totalAvailable: res.total,
      experiences: shape(res.items),
      browseUrl: `https://disordia.com/experiences?d=${destinationMatch.id}&dn=${encodeURIComponent(destinationMatch.path)}`,
      note: EXP_NOTE,
    });
  }

  const term = [query, destinationMatch?.name ?? dest].filter(Boolean).join(" ");
  const res = await freeText(term, currency, 1, Math.max(limit, 10));
  let items = res.items;
  if (args.freeCancellationOnly === true) items = items.filter((i) => i.flags.includes("FREE_CANCELLATION"));
  if (Number(args.maxPrice) > 0) items = items.filter((i) => i.price != null && i.price <= Number(args.maxPrice));
  return result({
    search: term,
    totalAvailable: res.total,
    sampleFiltered: args.freeCancellationOnly === true || Number(args.maxPrice) > 0,
    experiences: shape(items),
    browseUrl: `https://disordia.com/experiences?q=${encodeURIComponent(term)}`,
    note: EXP_NOTE,
  });
}

async function callTool(name: string, args: Args) {
  if (name === "search_experiences" || name === "get_experience") return experienceTool(name, args);
  if (name === "quote_trip") {
    if (!isObj(args.trip)) return result({ error: "trip is required" }, true);
    const trip = normaliseTrip(args.trip);
    const started = Date.now();
    const { status, data } = await atlas<Record<string, unknown>>("POST", "/api/v1/travel/quotes", {
      trip,
      language: typeof args.language === "string" ? args.language : "en",
      ...(typeof args.sessionId === "string" ? { sessionId: args.sessionId } : {}),
    });
    const offers = Array.isArray(data.offers)
      ? (data.offers as Offer[]).slice(0, 10).map((o) => compactOffer(o, data.guaranteeCurrency as string | undefined))
      : [];
    if (status >= 400) {
      logFailure(name, {
        http: status,
        code: errorOf(data),
        residence: trip.countryResidence,
        state: trip.stateResidence ?? null,
        destinations: trip.arrivalCountries,
        travellers: Array.isArray(trip.travellers) ? trip.travellers.length : null,
        ms: Date.now() - started,
      });
    }
    return result(
      {
        ok: (data.ok as boolean) ?? status < 400,
        sessionId: data.sessionId ?? null,
        offersFound: Array.isArray(data.offers) ? data.offers.length : 0,
        offers,
        error: errorOf(data),
        note:
          "Show each offer's insurer, plan, price and main cover with its excess, exactly as returned. Cover amounts are in coverCurrency. To buy, call create_purchase_link with this sessionId, the same trip and the offerId. Policies are sold by HelloSafe SAS (ORIAS 21008038), not by Disordia; check the IPID before paying.",
      },
      status >= 400,
    );
  }

  if (name === "create_purchase_link") {
    if (typeof args.sessionId !== "string" || !isObj(args.trip)) {
      return result({ error: "sessionId and trip from quote_trip are required" }, true);
    }
    const offerId = Number(args.offerId);
    const body = {
      sessionId: args.sessionId,
      trip: normaliseTrip(args.trip),
      ...(Number.isFinite(offerId) && offerId > 0 ? { offerId } : {}),
      language: typeof args.language === "string" ? args.language : "en",
    };
    let { status, data } = await atlas<Record<string, unknown>>("POST", "/api/v1/travel/links", LINK_CODE ? { ...body, linkCode: LINK_CODE } : body);
    if (LINK_CODE && (errorOf(data) === "LINK_NOT_FOUND" || errorOf(data) === "BAD_LINK_CODE")) {
      console.log(JSON.stringify({ event: "mcp_link_code_rejected" }));
      ({ status, data } = await atlas<Record<string, unknown>>("POST", "/api/v1/travel/links", body));
    }
    if (status >= 400) logFailure(name, { http: status, code: errorOf(data) });
    return result(
      {
        ok: (data.ok as boolean) ?? status < 400,
        url: data.url ?? null,
        offerId: data.offerId ?? null,
        expiresAt: data.expiresAt ?? null,
        error: errorOf(data),
        note: status < 400
          ? "Give the traveller this link as a clickable link. It opens the HelloSafe checkout for this offer; nothing is charged until they pay there."
          : "If the quote session expired, run quote_trip again with the same trip and retry with the new sessionId.",
      },
      status >= 400,
    );
  }

  if (name === "coach_cards") {
    const country = typeof args.country === "string" ? args.country : undefined;
    const { status, data } = await atlas<Record<string, unknown>>("GET", "/api/v1/coach/cards", undefined, { country });
    return result(data, status >= 400);
  }

  if (name === "coach_bilan") {
    if (typeof args.residence !== "string" || !Array.isArray(args.destinations)) {
      return result({ error: "residence and destinations are required" }, true);
    }
    const { status, data } = await atlas<Record<string, unknown>>("POST", "/api/v1/coach/bilan", {
      residence: args.residence,
      destinations: args.destinations.slice(0, 10),
      ...(isObj(args.card) ? { card: args.card } : {}),
      ...(isObj(args.trip) ? { trip: args.trip } : {}),
      ...(typeof args.market === "string" ? { market: args.market } : {}),
      ...(LINK_CODE ? { ref: LINK_CODE } : {}),
    });
    return result(data, status >= 400);
  }

  return null;
}

type RpcRequest = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Args };
type RpcResponse = { jsonrpc: "2.0"; id: string | number | null; result?: unknown; error?: { code: number; message: string } };

const ok = (id: RpcRequest["id"], res: unknown): RpcResponse => ({ jsonrpc: "2.0", id: id ?? null, result: res });
const fail = (id: RpcRequest["id"], code: number, message: string): RpcResponse => ({
  jsonrpc: "2.0",
  id: id ?? null,
  error: { code, message },
});

/** Returns null for notifications (no id). */
export async function handleRpc(msg: RpcRequest): Promise<RpcResponse | null> {
  if (!msg || typeof msg !== "object" || typeof msg.method !== "string") return fail(null, -32600, "Invalid Request");
  if (msg.id === undefined) return null;
  const params = isObj(msg.params) ? msg.params : {};

  switch (msg.method) {
    case "initialize": {
      const requested = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return ok(msg.id, {
        protocolVersion: PROTOCOLS.includes(requested) ? requested : PROTOCOLS[1],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok(msg.id, {});
    case "tools/list":
      return ok(msg.id, { tools: TOOLS });
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      const args = isObj(params.arguments) ? params.arguments : {};
      if (!TOOLS.some((t) => t.name === name)) return fail(msg.id, -32602, `Unknown tool: ${name}`);
      try {
        return ok(msg.id, await callTool(name, args));
      } catch (error) {
        const timeout = error instanceof Error && error.name === "TimeoutError";
        const trip = isObj(args.trip) ? normaliseTrip(args.trip) : null;
        logFailure(name, {
          error: error instanceof Error ? error.name : "unknown",
          residence: trip?.countryResidence ?? args.residence ?? null,
          state: trip?.stateResidence ?? null,
          destinations: trip?.arrivalCountries ?? args.destinations ?? null,
        });
        if (name === "search_experiences" || name === "get_experience") {
          return ok(msg.id, result({ error: "The Viator catalogue did not answer. Try again in a moment, or browse https://disordia.com/experiences." }, true));
        }
        return ok(
          msg.id,
          result(
            {
              error: timeout
                ? "HelloSafe is slow to answer right now. Wait a few seconds and call the tool again with the same trip."
                : "The HelloSafe call failed. Call the tool again; if it keeps failing, send the traveller to https://disordia.com/compare.",
            },
            true,
          ),
        );
      }
    }
    case "resources/list":
      return ok(msg.id, { resources: [] });
    case "prompts/list":
      return ok(msg.id, { prompts: [] });
    default:
      return fail(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

