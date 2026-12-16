import { createFileRoute } from "@tanstack/react-router";
import { destinations, ViatorError } from "@/lib/viator.server";

// Destination autocomplete. ?q=lisb → up to 10 matches (cities first). ?id=… → one destination.
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const RANK: Record<string, number> = { CITY: 0, TOWN: 1, VILLAGE: 2, NEIGHBORHOOD: 3, ISLAND: 4, REGION: 5, NATIONAL_PARK: 6, STATE: 7, PROVINCE: 7, COUNTRY: 8 };

export const Route = createFileRoute("/api/experiences/destinations")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const q = norm((url.searchParams.get("q") ?? "").trim()).slice(0, 60);
        const id = url.searchParams.get("id");
        try {
          const list = await destinations();
          if (id) {
            const d = list.find((x) => x.id === id);
            return Response.json({ destination: d ?? null }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
          }
          if (q.length < 2) return Response.json({ results: [] });
          const results = list
            .map((d) => {
              const n = norm(d.name);
              const score = n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : norm(d.path).includes(q) ? 3 : 9;
              return { d, score: score * 10 + (RANK[d.type] ?? 6) };
            })
            .filter((x) => x.score < 90)
            .sort((a, b) => a.score - b.score || a.d.name.length - b.d.name.length)
            .slice(0, 10)
            .map((x) => ({ id: x.d.id, name: x.d.name, path: x.d.path, type: x.d.type }));
          return Response.json({ results }, { headers: { "Cache-Control": "public, max-age=600, s-maxage=86400" } });
        } catch (e) {
          const status = e instanceof ViatorError ? e.status : 500;
          return Response.json({ error: "destinations_unavailable" }, { status: status === 503 ? 503 : 502 });
        }
      },
    },
  },
});
