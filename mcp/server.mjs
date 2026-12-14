#!/usr/bin/env node
/**
 * Disordia Atlas MCP. Stdio only. Not served on disordia.com.
 * Needs ATLAS_KEY_ID and ATLAS_SIGNING_SECRET. Never prints them.
 */
import readline from "node:readline";
import { atlas, compactOffer, linkCode } from "./atlas.mjs";

const SERVER = { name: "disordia-atlas", version: "1.0.1" };
const PROTOCOLS = new Set(["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"]);
const LATEST = "2025-06-18";

const tripSchema = {
  type: "object",
  description: "The trip to price. Dates are YYYY-MM-DD. Countries are ISO alpha-2.",
  properties: {
    intent: {
      type: "string",
      enum: [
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
      ],
    },
    startDate: { type: "string" },
    endDate: { type: "string" },
    countryResidence: { type: "string", description: "ISO alpha-2, e.g. PT or US" },
    stateResidence: { type: "string", description: "Required for US residents, e.g. NY" },
    arrivalCountries: { type: "array", items: { type: "string" } },
    travellers: {
      type: "array",
      items: { type: "object", properties: { age: { type: "number" } }, required: ["age"] },
    },
    tripPrice: { type: "number" },
    tripBoughtDate: { type: "string" },
    currency: { type: "string" },
    shouldCoverCancellation: { type: "boolean" },
    shouldCoverExtremeSports: { type: "boolean" },
    isAnnual: { type: "boolean" },
  },
  required: ["intent", "startDate", "endDate", "countryResidence", "arrivalCountries", "travellers"],
};

const tools = [
  {
    name: "atlas_status",
    title: "Atlas key status",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    description:
      "Live HelloSafe Atlas key state: mode (live or sandbox), scopes, today's quota, and the trip intents the catalogue accepts. Does not price a trip.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "quote_trip",
    title: "Quote a trip",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    description:
      "Price one trip against the HelloSafe catalogue. Read-only: no policy is sold. Returns the cheapest offers and a sessionId. Pass that sessionId to create_purchase_link if the traveller should buy. Disordia is not the insurer.",
    inputSchema: {
      type: "object",
      properties: {
        trip: tripSchema,
        language: { type: "string", description: "Offer language, default en" },
        sessionId: { type: "string", description: "Echo a previous session to keep the same traveller" },
      },
      required: ["trip"],
    },
  },
  {
    name: "create_purchase_link",
    title: "Create a purchase link",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    description:
      "Mint a tracked HelloSafe purchase link for a quote session. This attributes the sale to Disordia. Call it only when someone should actually open the checkout. Requires the sessionId from quote_trip and the same trip.",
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
  },
  {
    name: "list_sales",
    title: "List credited sales",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    description: "Sales credited to Disordia (widget, link, or API). Use after a missed webhook.",
    inputSchema: {
      type: "object",
      properties: {
        since: { type: "string", description: "ISO date" },
        status: { type: "string", enum: ["pending", "validated", "cancelled"] },
        linkCode: { type: "string" },
        cursor: { type: "string" },
        limit: { type: "number", minimum: 1, maximum: 100 },
      },
    },
  },
  {
    name: "coach_cards",
    title: "Bank cards for the coach",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    description: "Bank cards the HelloSafe coach can compare, for a residence country. Use the catalogueId in coach_bilan.",
    inputSchema: {
      type: "object",
      properties: { country: { type: "string", description: "ISO alpha-2, optional" } },
    },
  },
  {
    name: "coach_bilan",
    title: "Card cover gaps",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    description:
      "Compare a traveller's bank-card travel cover with the trip. Returns coverage gaps and a tracked quote URL. Sell-side data, not a policy and not medical advice.",
    inputSchema: {
      type: "object",
      properties: {
        residence: { type: "string" },
        destinations: { type: "array", items: { type: "string" } },
        card: {
          type: "object",
          description: "One of {catalogueId}, {bin}, {bank, network, tier}, {network, tier}, or {none: true}",
        },
        trip: {
          type: "object",
          properties: {
            friends: { type: "boolean" },
            longTrip: { type: "boolean" },
            riskyActivity: { type: "boolean" },
          },
        },
        market: { type: "string", enum: ["fr", "us", "ca", "sg", "my", "universal"] },
      },
      required: ["residence", "destinations"],
    },
  },
];

function text(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

async function callTool(name, args) {
  if (name === "atlas_status") {
    const { status, data } = await atlas("GET", "/api/v1/travel/meta");
    const key = data.key ?? {};
    return text(
      {
        http: status,
        ok: data.ok ?? status < 400,
        mode: key.mode ?? null,
        scopes: key.scopes ?? [],
        quota: key.quota ?? null,
        lifetime: key.lifetime ?? null,
        intents: data.trip?.intents ?? [],
        languages: data.trip?.languages ?? [],
        error: data.error ?? data.code ?? null,
      },
      status >= 400,
    );
  }

  if (name === "quote_trip") {
    const { status, data } = await atlas("POST", "/api/v1/travel/quotes", {
      body: { trip: args.trip, language: args.language ?? "en", ...(args.sessionId ? { sessionId: args.sessionId } : {}) },
    });
    const offers = Array.isArray(data.offers) ? data.offers.map(compactOffer) : [];
    return text(
      {
        http: status,
        ok: data.ok ?? status < 400,
        mode: data.mode ?? null,
        sessionId: data.sessionId ?? null,
        offers,
        error: data.error ?? data.code ?? null,
      },
      status >= 400,
    );
  }

  if (name === "create_purchase_link") {
    const { status, data } = await atlas("POST", "/api/v1/travel/links", {
      body: {
        sessionId: args.sessionId,
        trip: args.trip,
        ...(args.offerId ? { offerId: args.offerId } : {}),
        language: args.language ?? "en",
        ...(linkCode() ? { linkCode: linkCode() } : {}),
      },
    });
    return text(
      {
        http: status,
        ok: data.ok ?? status < 400,
        url: data.url ?? null,
        orderRef: data.orderRef ?? null,
        offerId: data.offerId ?? null,
        replayed: data.replayed ?? false,
        error: data.error ?? data.code ?? null,
      },
      status >= 400,
    );
  }

  if (name === "list_sales") {
    const { status, data } = await atlas("GET", "/api/v1/travel/sales", {
      query: {
        since: args.since,
        status: args.status,
        linkCode: args.linkCode,
        cursor: args.cursor,
        limit: args.limit,
      },
    });
    return text({ http: status, ...data }, status >= 400);
  }

  if (name === "coach_cards") {
    const { status, data } = await atlas("GET", "/api/v1/coach/cards", { query: { country: args.country } });
    return text({ http: status, ...data }, status >= 400);
  }

  if (name === "coach_bilan") {
    const { status, data } = await atlas("POST", "/api/v1/coach/bilan", {
      body: {
        residence: args.residence,
        destinations: args.destinations,
        ...(args.card ? { card: args.card } : {}),
        ...(args.trip ? { trip: args.trip } : {}),
        ...(args.market ? { market: args.market } : {}),
        ...(linkCode() ? { ref: linkCode() } : {}),
      },
    });
    return text({ http: status, ...data }, status >= 400);
  }

  return text({ error: `Unknown tool ${name}` }, true);
}

async function handle(method, params) {
  if (method === "initialize") {
    const requested = params.protocolVersion;
    return {
      protocolVersion: PROTOCOLS.has(requested) ? requested : LATEST,
      capabilities: { tools: {} },
      serverInfo: SERVER,
    };
  }
  if (method === "ping") return {};
  if (method === "tools/list") return { tools };
  if (method === "tools/call") {
    try {
      return await callTool(params.name, params.arguments ?? {});
    } catch (error) {
      return text({ error: error instanceof Error ? error.message : "Atlas call failed" }, true);
    }
  }
  throw Object.assign(new Error(`Method not found: ${method}`), { code: -32601 });
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let message;
  try {
    message = JSON.parse(trimmed);
  } catch {
    process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}\n`);
    return;
  }
  if (message.id === undefined) return;
  handle(message.method, message.params ?? {})
    .then((result) => {
      process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: message.id, result })}\n`);
    })
    .catch((error) => {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: "2.0",
          id: message.id,
          error: { code: error.code ?? -32603, message: error.message ?? "error" },
        })}\n`,
      );
    });
});
