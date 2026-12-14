import { createHmac } from "node:crypto";

const ORIGIN = "https://atlas.hellosafe.com";

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

function sign(method, pathname, rawBody, ts) {
  const message = `${ts}.${method}.${pathname}.${rawBody}`;
  const hex = createHmac("sha256", required("ATLAS_SIGNING_SECRET")).update(message).digest("hex");
  return `v2=${hex}`;
}

export async function atlas(method, pathname, { body, query } = {}) {
  const rawBody = body === undefined ? "" : JSON.stringify(body);
  const ts = Math.floor(Date.now() / 1000).toString();
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const qs = search.toString();
  const response = await fetch(`${ORIGIN}${pathname}${qs ? `?${qs}` : ""}`, {
    method,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "user-agent": "DisordiaAtlas/1.0.1 (mcp)",
      "x-atlas-key-id": required("ATLAS_KEY_ID"),
      "x-atlas-timestamp": ts,
      "x-atlas-signature": sign(method, pathname, rawBody, ts),
    },
    body: method === "GET" ? undefined : rawBody,
    // A hung Atlas call must not hang the agent.
    signal: AbortSignal.timeout(20_000),
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

export const linkCode = () => process.env.ATLAS_LINK_CODE?.trim() || "disordia";

export function compactOffer(offer) {
  const guarantees = offer.guarantees ?? {};
  const slugs = Object.keys(guarantees);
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
