import { createFileRoute } from "@tanstack/react-router";
import { atlas } from "@/lib/atlas/client.server";

// TEMPORARY diagnostic: timings only, no keys or payloads. Remove after the fix.
async function timed(label: string, run: () => Promise<{ status: number }>) {
  const t = Date.now();
  try {
    const r = await run();
    return { label, ok: true, status: r.status, ms: Date.now() - t };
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
        ];
        return Response.json(
          { node: process.version, keyIdSet: Boolean(process.env.ATLAS_KEY_ID), results },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
