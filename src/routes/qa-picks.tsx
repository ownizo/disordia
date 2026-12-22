import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { inPlaces } from "@/lib/city-guides";
export const Route = createFileRoute("/qa-picks")({ component: QA });
function QA() {
  const [out, setOut] = useState("");
  useEffect(() => { void (async () => {
    const T: [string, string[], string][] = [["Bristol airport transfer", ["Bristol", "Bath", "London"], "transfer|taxi"], ["Heathrow private transfer to Bristol", ["Bristol", "Bath", "London", "Heathrow"], "bristol|bath|somerset"], ["London airport transfer Bath Bristol", ["Bristol", "Bath", "London", "Heathrow"], "bristol|bath|somerset"], ["Glastonbury tour", ["Bath", "Bristol", "Glastonbury", "London"], "glastonbury"], ["Albufeira jet ski", ["Algarve", "Albufeira", "Lagos", "Vilamoura", "Portimao", "Faro"], "jet.?ski"], ["Vilamoura jet ski rental", ["Algarve", "Albufeira", "Lagos", "Vilamoura", "Portimao", "Quarteira"], "jet.?ski"], ["Algarve quad buggy tour", ["Algarve", "Albufeira", "Lagos", "Vilamoura", "Portimao", "Faro"], "quad|buggy|atv"], ["Ericeira surf", ["Ericeira", "Mafra", "Peniche", "Lisbon"], "surf"], ["Cascais surf lesson", ["Cascais", "Costa da Caparica", "Caparica", "Lisbon"], "surf"], ["Stonehenge from Bath", ["Bath"], "stonehenge"], ["Rio de Janeiro sailing Guanabara Bay sunset", ["Rio de Janeiro"], "sunset|guanabara|sail|yacht|boat party"], ["Corvin castle day trip from Cluj-Napoca", ["Cluj", "Cluj-Napoca"], "dracula|corvin|bran"], ["Bangkok Muay Thai class beginner", ["Bangkok"], "class|training|lesson"]];
    const list = T.map(([q, p, m]) => ({ id: q, q, p, m }));
    let s = "";
    for (const l of list) {
      const d = await fetch(`/api/experiences/search?${new URLSearchParams({ q: l.q, cur: "EUR", page: "1", v: "2" })}`).then((r) => r.json()).catch(() => ({ items: [] })) as { items?: { title: string; url: string | null }[] };
      const ok = (d.items ?? []).filter((i) => inPlaces(l.p, i) && new RegExp(l.m ?? "", "i").test(i.title));
      s += `${l.id} ${ok.length}/${d.items?.length}: ${ok.slice(0, 3).map((i) => i.title.slice(0, 48)).join(" ; ")}\n`;
      setOut(s);
    }
    setOut(s + "DONE");
  })(); }, []);
  return <pre>{out}</pre>;
}
