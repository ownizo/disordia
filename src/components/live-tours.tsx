import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/experience-card";
import { inPlaces } from "@/lib/city-guides";
import { experienceSearch } from "@/lib/experience-editorial";
import { useCurrency, type ExperienceCard } from "@/lib/experiences";
import type { Lang } from "@/lib/i18n";

/** Live Viator listings for one search, limited to the places and the kind of activity the text talks about. The text stands on its own if Viator is down. */
export function LiveTours({ places, match, query, from, label, lang = "en", limit = 3 }: { places: string[]; match?: string; query: string; from: string; label: string; lang?: Lang; limit?: 2 | 3 }) {
  const [currency, , ready] = useCurrency();
  const [items, setItems] = useState<ExperienceCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const only = places.join("|");
  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    setFailed(false);
    fetch(`/api/experiences/search?${new URLSearchParams({ q: query, cur: currency, page: "1", v: "3", lang })}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { items?: ExperienceCard[] }) => setItems((d.items ?? []).filter((i) => inPlaces(only.split("|"), i) && (!match || new RegExp(match, "i").test(i.title))).slice(0, limit)))
      .catch(() => { if (!ctrl.signal.aborted) setFailed(true); });
    return () => ctrl.abort();
  }, [only, match, query, currency, ready, limit, lang]);
  return (
    <div className="mt-5">
      {failed || items?.length === 0 ? null : (
        <div className={`grid gap-5 sm:grid-cols-2 ${limit === 3 ? "lg:grid-cols-3" : ""}`}>
          {items ? items.map((i) => <Card key={i.code} item={i} from={from} lang={lang} />) : Array.from({ length: limit }, (_, i) => <div key={i} className="h-80 animate-pulse rounded-card bg-line/60" />)}
        </div>
      )}
      <a href={experienceSearch(lang, query)} className="mt-4 inline-flex items-center gap-1 font-semibold underline" data-cta="city-more" data-from={from}>
        {label}: {lang === "es" ? "ver todo" : "see all"} <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </div>
  );
}
