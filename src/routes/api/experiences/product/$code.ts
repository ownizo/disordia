import { createFileRoute } from "@tanstack/react-router";
import { productDetail, safeCurrency, ViatorError } from "@/lib/viator.server";

export const Route = createFileRoute("/api/experiences/product/$code")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const code = params.code;
        if (!/^[A-Za-z0-9_-]{2,40}$/.test(code)) return Response.json({ error: "bad_code" }, { status: 400 });
        const query = new URL(request.url).searchParams;
        const currency = safeCurrency(query.get("cur"));
        const camp = query.get("camp") ?? "";
        const campaign = /^[a-z0-9-]{1,60}$/.test(camp) ? camp : "catalogue";
        try {
          const product = await productDetail(code, currency, campaign, query.get("lang") === "es" ? "es" : "en");
          return Response.json({ product }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=900" } });
        } catch (e) {
          const status = e instanceof ViatorError ? e.status : 500;
          return Response.json({ error: status === 404 ? "not_found" : status === 503 ? "not_configured" : "product_failed" }, { status: status === 404 ? 404 : status === 503 ? 503 : 502 });
        }
      },
    },
  },
});
