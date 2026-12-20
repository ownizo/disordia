import { createFileRoute } from "@tanstack/react-router";
import { isWebKey, webCheckout } from "@/lib/atlas/web-quotes.server";

// HelloSafe checkout link for an offer chosen in the website comparator, opened in a window on the same page.
//   POST /api/checkout  { key, offerId }  →  { url, embedUrl }  |  410 { error: "expired" }  |  502 { error }
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export const Route = createFileRoute("/api/checkout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let a: { key?: unknown; offerId?: unknown } = {};
        try {
          a = await request.json();
        } catch {
          return Response.json({ error: "invalid" }, { status: 400, headers });
        }
        const offerId = Number(a.offerId);
        if (!isWebKey(a.key) || !Number.isInteger(offerId) || offerId < 1) return Response.json({ error: "invalid" }, { status: 400, headers });
        try {
          const link = await webCheckout(a.key, offerId);
          return link ? Response.json(link, { headers }) : Response.json({ error: "expired" }, { status: 410, headers });
        } catch (e) {
          console.error("[checkout]", (e as Error).message);
          return Response.json({ error: "unavailable" }, { status: 502, headers });
        }
      },
    },
  },
});
