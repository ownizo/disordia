import { createHmac, timingSafeEqual } from "node:crypto";
import { atlasKeyId, atlasSigningSecret, atlasWebhookSecret } from "@/lib/atlas/credentials.server";

const ORIGIN = "https://atlas.hellosafe.com";

export type AtlasTrip = {
  intent: "forTourism";
  startDate: string;
  endDate: string;
  countryResidence: string;
  stateResidence?: string;
  arrivalCountries: string[];
  travellers: { age: number }[];
};

type AtlasResult<T> = { status: number; data: T };

function sign(method: string, pathname: string, rawBody: string, ts: string): string {
  const message = `${ts}.${method}.${pathname}.${rawBody}`;
  const hex = createHmac("sha256", atlasSigningSecret).update(message).digest("hex");
  return `v2=${hex}`;
}

export async function atlas<T>(
  method: "GET" | "POST",
  pathname: string,
  body?: unknown,
  query?: Record<string, string | number | undefined | null>,
): Promise<AtlasResult<T>> {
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
      "content-type": "application/json",
      "x-atlas-key-id": atlasKeyId,
      "x-atlas-timestamp": ts,
      "x-atlas-signature": sign(method, pathname, rawBody, ts),
    },
    body: method === "GET" ? undefined : rawBody,
    signal: AbortSignal.timeout(Number(process.env.ATLAS_TIMEOUT_MS) || 25_000),
  });
  const data = (await response.json().catch(() => ({}))) as T;
  return { status: response.status, data };
}

export function priceTrip(trip: AtlasTrip, language = "en") {
  return atlas<{
    ok?: boolean;
    mode?: string;
    sessionId?: string;
    offers?: { id: number; name?: string | null; price?: { amount: number; currency: string } }[];
    error?: string;
    code?: string;
  }>("POST", "/api/v1/travel/quotes", { trip, language });
}

export function mintLink(input: { sessionId: string; trip: AtlasTrip; offerId?: number; language?: string }) {
  return atlas<{
    ok?: boolean;
    url?: string;
    orderRef?: string | null;
    offerId?: number | null;
    error?: string;
    code?: string;
  }>("POST", "/api/v1/travel/links", {
    sessionId: input.sessionId,
    trip: input.trip,
    offerId: input.offerId,
    language: input.language ?? "en",
    ...(process.env.ATLAS_LINK_CODE?.trim() ? { linkCode: process.env.ATLAS_LINK_CODE.trim() } : {}),
  });
}

export function verifyWebhook(timestamp: string, rawBody: string, header: string | null): boolean {
  if (!header || !timestamp) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = createHmac("sha256", atlasWebhookSecret).update(`${timestamp}.${rawBody}`).digest("hex");
  const presented = header
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.startsWith("v1="))
    .map((part) => part.slice(3));
  return presented.some((hex) => {
    if (hex.length !== expected.length) return false;
    return timingSafeEqual(Buffer.from(hex), Buffer.from(expected));
  });
}
