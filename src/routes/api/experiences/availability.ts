import { createFileRoute } from "@tanstack/react-router";
import { availableDates, checkAvailability, safeCurrency, ViatorError } from "@/lib/viator.server";

// GET ?code=X → bookable dates. GET ?code=X&date=YYYY-MM-DD&pax=ADULT:2,CHILD:1&cur=EUR → exact prices for that date.
const CODE = /^[A-Za-z0-9_-]{2,40}$/;
const BANDS = new Set(["ADULT", "SENIOR", "YOUTH", "CHILD", "INFANT", "TRAVELER"]);

export const Route = createFileRoute("/api/experiences/availability")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const p = new URL(request.url).searchParams;
        const code = p.get("code") ?? "";
        if (!CODE.test(code)) return Response.json({ error: "bad_code" }, { status: 400 });
        try {
          const date = p.get("date");
          if (!date) {
            const dates = await availableDates(code);
            return Response.json({ dates }, { headers: { "Cache-Control": "public, max-age=900, s-maxage=1800" } });
          }
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: "bad_date" }, { status: 400 });
          const pax = (p.get("pax") ?? "ADULT:2")
            .split(",")
            .map((x) => x.split(":"))
            .filter(([b, n]) => BANDS.has(b) && /^\d{1,2}$/.test(n ?? ""))
            .map(([b, n]) => ({ band: b, count: Math.min(30, Number(n)) }));
          if (!pax.some((x) => x.count > 0)) return Response.json({ error: "bad_pax" }, { status: 400 });
          const res = await checkAvailability(code, date, pax, safeCurrency(p.get("cur")));
          return Response.json(res, { headers: { "Cache-Control": "public, max-age=120, s-maxage=300" } });
        } catch (e) {
          const status = e instanceof ViatorError ? e.status : 500;
          return Response.json({ error: "availability_failed" }, { status: status === 503 ? 503 : status === 400 ? 400 : 502 });
        }
      },
    },
  },
});
