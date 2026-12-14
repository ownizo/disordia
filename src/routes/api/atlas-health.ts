import { createFileRoute } from "@tanstack/react-router";
import { atlas } from "@/lib/atlas/client.server";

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
        const q = (label: string, trip: Record<string, unknown>) =>
          timed(label, () => atlas("POST", "/api/v1/travel/quotes", { trip, language: "en" }).then((r) => ({ status: r.status, error: (r.data as { error?: unknown; code?: unknown }).error ?? (r.data as { code?: unknown }).code } as { status: number }))));
        const base = { intent: "forTourism", startDate: "2027-04-10", endDate: "2027-04-24", countryResidence: "US", arrivalCountries: ["JP"], travellers: [{ age: 34 }, { age: 36 }] };
        const results = await Promise.all([
          q("state TX", { ...base, stateResidence: "TX" }),
          q("state Texas", { ...base, stateResidence: "Texas" }),
          q("no state", base),
          q("lowercase us/jp", { ...base, countryResidence: "us", arrivalCountries: ["jp"], stateResidence: "TX" }),
          q("currency USD", { ...base, stateResidence: "TX", currency: "USD" }),
        ]);
        return Response.json(
          { node: process.version, keyIdSet: Boolean(process.env.ATLAS_KEY_ID), results },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
