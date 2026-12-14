import { createFileRoute } from "@tanstack/react-router";
import { atlas } from "@/lib/atlas/client.server";
import { handleRpc } from "@/lib/mcp/server.server";

// TEMPORARY diagnostic: timings only, no keys or payloads. Remove after the fix.
async function timed(label: string, run: () => Promise<{ status: number }>) {
  const t = Date.now();
  try {
    const r = await run();
    return { label, ok: true, status: r.status, extra: (r as { error?: unknown }).error ?? null, ms: Date.now() - t };
  } catch (e) {
    const err = e as Error & { cause?: { code?: string; message?: string } };
    return { label, ok: false, error: err.name, cause: err.cause?.code ?? err.cause?.message ?? null, ms: Date.now() - t };
  }
}

export const Route = createFileRoute("/api/atlas-health")({
  server: {
    handlers: {
      GET: async () => {
        const results = [
          await timed("example.com", () => fetch("https://example.com", { signal: AbortSignal.timeout(8000) })),
          await timed("atlas root (unsigned)", () =>
            fetch("https://atlas.hellosafe.com/api/v1/travel/meta", { signal: AbortSignal.timeout(8000) }),
          ),
          await timed("atlas meta (signed)", () => atlas("GET", "/api/v1/travel/meta")),
          await timed("coach cards FR (direct)", () => atlas("GET", "/api/v1/coach/cards", undefined, { country: "FR" })),
          await timed("quote PT-BR (direct)", () =>
            atlas("POST", "/api/v1/travel/quotes", {
              trip: { intent: "forTourism", startDate: "2027-02-01", endDate: "2027-02-15", countryResidence: "PT", arrivalCountries: ["BR"], travellers: [{ age: 45 }] },
              language: "en",
            }),
          ),
          await timed("mcp quote_trip US-TX", async () => {
            const r = await handleRpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "quote_trip", arguments: { trip: { intent: "forTourism", startDate: "2027-04-10", endDate: "2027-04-24", countryResidence: "US", stateResidence: "TX", arrivalCountries: ["JP"], travellers: [{ age: 34 }, { age: 36 }] } } } });
            const sc = (r?.result as { structuredContent?: { offers?: unknown[]; error?: string } })?.structuredContent;
            return { status: sc?.offers?.length ?? -1, error: sc?.error } as { status: number };
          }),
        ];
        return Response.json(
          { node: process.version, keyIdSet: Boolean(process.env.ATLAS_KEY_ID), results },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
