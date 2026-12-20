import { createFileRoute } from "@tanstack/react-router";
import { QuoteInputError, QuoteServiceError, webQuote } from "@/lib/atlas/web-quotes.server";

// Live travel insurance offers for the website comparator (src/components/widget-slot.tsx), from the HelloSafe Atlas API.
//   POST /api/quote  { residence, destinations[], start, end, ages[], intent, cancellation?, tripCost?, extreme?, lang, campaign }
//   → { key, expiresAt, offers[] }  |  400 { error: "invalid", field }  |  502/503 { error }
// Trip parameters only: no name, email or other personal data.
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export const Route = createFileRoute("/api/quote")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let input: unknown;
        try {
          input = await request.json();
        } catch {
          return Response.json({ error: "invalid", field: "body" }, { status: 400, headers });
        }
        try {
          return Response.json(await webQuote((input ?? {}) as Record<string, unknown>), { headers });
        } catch (e) {
          if (e instanceof QuoteInputError) return Response.json({ error: "invalid", field: e.field }, { status: 400, headers });
          if (e instanceof QuoteServiceError) {
            console.error("[quote] atlas", e.status, e.message);
            return Response.json({ error: e.status === 429 ? "busy" : "unavailable" }, { status: e.status === 503 ? 503 : 502, headers });
          }
          console.error("[quote]", (e as Error).message);
          return Response.json({ error: "unavailable" }, { status: 502, headers });
        }
      },
    },
  },
});
