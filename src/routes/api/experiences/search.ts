import { createFileRoute } from "@tanstack/react-router";
import { FLAGS, SORTS, freeText, safeCurrency, searchProducts, ViatorError, type SortKey } from "@/lib/viator.server";

// Experience search. Either ?d=<destinationId> (filtered catalogue) or ?q=<free text>.
const num = (v: string | null, min: number, max: number) => {
  if (v == null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : undefined;
};
const date = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

export const Route = createFileRoute("/api/experiences/search")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const p = new URL(request.url).searchParams;
        const currency = safeCurrency(p.get("cur"));
        const lang = p.get("lang") === "es" ? "es" : "en";
        const page = num(p.get("page"), 1, 200) ?? 1;
        const perPage = 24;
        const headers = { "Cache-Control": "public, max-age=300, s-maxage=1800" };
        try {
          const d = p.get("d");
          if (d && /^\d{1,8}$/.test(d)) {
            const sortParam = p.get("sort") ?? "recommended";
            const sort = (sortParam in SORTS ? sortParam : "recommended") as SortKey;
            const flags = (p.get("flags") ?? "").split(",").filter((f) => (FLAGS as readonly string[]).includes(f));
            const res = await searchProducts({
              destination: d,
              sort,
              flags,
              minPrice: num(p.get("min"), 0, 100000),
              maxPrice: num(p.get("max"), 0, 100000),
              minRating: num(p.get("rating"), 0, 5),
              maxDuration: num(p.get("dur"), 0, 100000),
              startDate: date(p.get("from")),
              endDate: date(p.get("to")),
              tag: num(p.get("tag"), 1, 1_000_000),
              page,
              perPage,
              currency,
              lang,
            });
            return Response.json({ ...res, page, perPage }, { headers });
          }
          const q = (p.get("q") ?? "").trim().slice(0, 80);
          if (q.length >= 2) {
            const res = await freeText(q, currency, page, perPage, lang);
            return Response.json({ ...res, page, perPage }, { headers });
          }
          return Response.json({ error: "missing_query" }, { status: 400 });
        } catch (e) {
          const status = e instanceof ViatorError ? e.status : 500;
          return Response.json({ error: status === 503 ? "not_configured" : "search_failed" }, { status: status === 503 ? 503 : 502 });
        }
      },
    },
  },
});
