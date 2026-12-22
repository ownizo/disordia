import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { cities, inPlaces } from "@/lib/city-guides";
import { liveGuides } from "@/lib/live-guides";
export const Route = createFileRoute("/qa-picks")({ component: QA });
function QA() {
  const [out, setOut] = useState("");
  useEffect(() => { void (async () => {
    const list = [...cities.flatMap((c) => c.vibes.map((v) => ({ id: c.id + "/" + v.id, q: v.query, p: c.places, m: v.match }))), ...liveGuides.filter((g) => !(g.key === "boom" && g.lang === "es")).flatMap((g) => (g.tours?.picks ?? []).map((v) => ({ id: g.key + "/" + v.id, q: v.query, p: v.places, m: v.match })))];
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
