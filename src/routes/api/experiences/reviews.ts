import { createFileRoute } from "@tanstack/react-router";
import { productReviews } from "@/lib/viator.server";

// Traveller reviews, loaded in the browser only (never in the page source) and kept out of search engines
// by robots.txt (Disallow: /api/) and X-Robots-Tag, as Viator requires.
export const Route = createFileRoute("/api/experiences/reviews")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const p = new URL(request.url).searchParams;
        const code = p.get("code") ?? "";
        if (!/^[A-Za-z0-9_-]{2,40}$/.test(code)) return Response.json({ error: "bad_code" }, { status: 400 });
        const start = Math.max(1, Math.min(500, Number(p.get("start")) || 1));
        try {
          const res = await productReviews(code, p.get("lang") === "es" ? "es" : "en", start, 6);
          return Response.json(res, { headers: { "Cache-Control": "public, max-age=300, s-maxage=600", "X-Robots-Tag": "noindex" } });
        } catch {
          return Response.json({ error: "reviews_failed" }, { status: 502, headers: { "X-Robots-Tag": "noindex" } });
        }
      },
    },
  },
});
