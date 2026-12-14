import { atlas } from "@/lib/atlas/client.server";

// Public, hosted MCP for disordia.com (Streamable HTTP, stateless, JSON responses).
// The Atlas keys stay on Netlify. Only traveller-facing tools are exposed here:
// key status and credited sales stay in the local stdio server (mcp/server.mjs).

export const SERVER_INFO = { name: "disordia-atlas", title: "Disordia Atlas", version: "1.1.0" };
const PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const LINK_CODE = "disordia";

const INSTRUCTIONS =
  "Disordia compares travel insurance from the HelloSafe catalogue. Disordia is a marketing site, not an insurer or broker: HelloSafe SAS (ORIAS 21008038) sells the policy. Use quote_trip to price a trip, then create_purchase_link only when the traveller wants to buy. Prices are HelloSafe's. Never promise cover; point to the policy wording at checkout.";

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

export const TOOLS = [
  {
    name: "quote_trip",
    title: "Quote a trip",
    description:
      "Price one trip against the HelloSafe travel insurance catalogue (40+ insurers). Read-only: nothing is sold. Returns the cheapest offers and a sessionId for create_purchase_link. Disordia is not the insurer.",
    inputSchema: {
      type: "object",
      properties: {
        trip: tripSchema,
        language: { type: "string", description: "Offer language, default en" },
        sessionId: { type: "string", description: "Echo a previous sessionId to keep the same traveller" },
      },
      required: ["trip"],
    },
    annotations: { readOnlyHint: true, openWorldHint: true },
  },
  {
    name: "create_purchase_link",
    title: "Create a purchase link",
    description:
      "Create a HelloSafe checkout link for a quoted trip. Call it only when the traveller wants to buy, with the sessionId and the same trip from quote_trip. Payment and the contract happen on HelloSafe.",
    inputSchema: {
      type: "object",
      properties: {
        sessionId: { type: "string" },
        trip: tripSchema,
        offerId: { type: "number", description: "Land on this offer. Omit to show the list." },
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
    annotations: { readOnlyHint: true, openWorldHint: true },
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
    annotations: { readOnlyHint: true, openWorldHint: true },
  },
] as const;

type Args = Record<string, unknown>;
type Offer = {
  id: number;
  name?: string | null;
  plan?: string | null;
  insurer?: { name?: string } | null;
  price?: { amount: number; currency: string; isStartingPrice?: boolean; period?: string | null } | null;
  guarantees?: Record<string, unknown>;
};

function result(data: unknown, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    ...(isError ? { isError: true } : {}),
  };
}

function compactOffer(offer: Offer) {
  const slugs = Object.keys(offer.guarantees ?? {});
  return {
    id: offer.id,
    name: offer.name ?? null,
    plan: offer.plan ?? null,
    insurer: offer.insurer?.name ?? null,
    price: offer.price
      ? {
          amount: offer.price.amount,
          currency: offer.price.currency,
          isStartingPrice: offer.price.isStartingPrice ?? false,
          period: offer.price.period ?? null,
        }
      : null,
    guaranteeCount: slugs.length,
    guarantees: slugs.slice(0, 12),
  };
}

const errorOf = (d: Record<string, unknown>) => (d.error ?? d.code ?? null) as string | null;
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

async function callTool(name: string, args: Args) {
  if (name === "quote_trip") {
    if (!isObj(args.trip)) return result({ error: "trip is required" }, true);
    const trip = normaliseTrip(args.trip);
    const started = Date.now();
    const { status, data } = await atlas<Record<string, unknown>>("POST", "/api/v1/travel/quotes", {
      trip,
      language: typeof args.language === "string" ? args.language : "en",
      ...(typeof args.sessionId === "string" ? { sessionId: args.sessionId } : {}),
    });
    const offers = Array.isArray(data.offers) ? (data.offers as Offer[]).slice(0, 15).map(compactOffer) : [];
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
      { ok: (data.ok as boolean) ?? status < 400, sessionId: data.sessionId ?? null, offers, error: errorOf(data), seller: "HelloSafe SAS" },
      status >= 400,
    );
  }

  if (name === "create_purchase_link") {
    if (typeof args.sessionId !== "string" || !isObj(args.trip)) {
      return result({ error: "sessionId and trip from quote_trip are required" }, true);
    }
    const { status, data } = await atlas<Record<string, unknown>>("POST", "/api/v1/travel/links", {
      sessionId: args.sessionId,
      trip: normaliseTrip(args.trip),
      ...(typeof args.offerId === "number" ? { offerId: args.offerId } : {}),
      language: typeof args.language === "string" ? args.language : "en",
      linkCode: LINK_CODE,
    });
    return result(
      { ok: (data.ok as boolean) ?? status < 400, url: data.url ?? null, offerId: data.offerId ?? null, error: errorOf(data) },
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
      ref: LINK_CODE,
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
