import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Shell } from "@/components/shell";
import { Card } from "@/components/experience-card";
import { AffiliateNotice } from "@/components/affiliate-notice";
import { RichText } from "@/components/rich-text";
import { AUTHOR, AUTHOR_PATH } from "@/lib/author";
import { cities, cityArticle, cityArticles, cityById, CITY_DATE, isInCity } from "@/lib/city-guides";
import { experienceHubs, experienceSearch } from "@/lib/experience-editorial";
import { useCurrency, type ExperienceCard } from "@/lib/experiences";

const hubs = { es: experienceHubs.es, fr: experienceHubs.fr };

/** Three live Viator listings for one search. The editorial text around it stands on its own if Viator is down. */
function LiveTours({ cityId, query, from, label }: { cityId: string; query: string; from: string; label: string }) {
  const [currency, , ready] = useCurrency();
  const [items, setItems] = useState<ExperienceCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    setFailed(false);
    fetch(`/api/experiences/search?${new URLSearchParams({ q: query, cur: currency, page: "1", v: "2" })}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { items?: ExperienceCard[] }) => setItems((d.items ?? []).filter((i) => isInCity(cityById(cityId), i)).slice(0, 3)))
      .catch(() => { if (!ctrl.signal.aborted) setFailed(true); });
    return () => ctrl.abort();
  }, [cityId, query, currency, ready]);
  return (
    <div className="mt-5">
      {failed || items?.length === 0 ? null : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items ? items.map((i) => <Card key={i.code} item={i} from={from} />) : [0, 1, 2].map((i) => <div key={i} className="h-80 animate-pulse rounded-card bg-line/60" />)}
        </div>
      )}
      <a href={experienceSearch("en", query)} className="mt-4 inline-flex items-center gap-1 font-semibold underline" data-cta="city-more" data-from={from}>
        {label}: see all <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </div>
  );
}

function Byline() {
  return (
    <div className="mt-5 flex items-center gap-3 text-sm text-muted">
      <img src="/images/hugo-goncalves-avatar.webp" alt={AUTHOR.name} width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
      <div>
        <p>{AUTHOR.role}: <a href={AUTHOR_PATH} className="font-semibold text-ink underline">{AUTHOR.name}</a></p>
        <p>Individual review pending · Sources consulted: <time dateTime={CITY_DATE}>{CITY_DATE}</time></p>
      </div>
    </div>
  );
}

function PlotTwist({ cityId, from }: { cityId: string; from: string }) {
  const c = cityById(cityId);
  return (
    <aside className="mt-12 rounded-card bg-ink p-6 text-paper md:p-8" aria-labelledby="plot-twist">
      <h2 id="plot-twist" className="font-display text-3xl text-yolk">{c.insurance.title}</h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-paper/90">{c.insurance.body}</p>
      <a href={`/compare?from=${from}`} className="dz-primary mt-5 w-full sm:w-auto" data-cta="city-insurance" data-event="click_hellosafe" data-from={from}>
        {c.insurance.cta} <ArrowRight className="size-4" aria-hidden="true" />
      </a>
      <p className="mt-3 text-xs text-paper/70">Policies are sold by HelloSafe SAS, an insurance broker (ORIAS 21008038). Disordia is a marketing site, not an intermediary. Cover, limits and exclusions are whatever the policy says.</p>
    </aside>
  );
}

function Sources({ list }: { list: { title: string; url: string }[] }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-xl">Where we checked</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {list.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.title}</a></li>)}
      </ul>
      <p className="mt-4 max-w-3xl text-sm text-muted">Rules, opening days and prices change. Confirm on the official site and on the Viator listing before paying. Viator handles payment, tickets, changes and refunds.</p>
    </section>
  );
}

export function CityGuideView({ id }: { id: string }) {
  const c = cityById(id);
  return (
    <Shell alternatives={hubs} primaryAction={{ href: "#picks", label: `Find ${c.name} tours` }}>
      <article className="mx-auto max-w-6xl px-4 pt-10 pb-10">
        <a href="/experiences" className="text-sm font-semibold text-coral">Experiences / {c.name}</a>
        <h1 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">{c.title}</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">{c.verdict}</p>
        <Byline />
        <AffiliateNotice className="mt-5" />
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Jump to">
          {c.vibes.map((v) => <a key={v.id} href={`#${v.id}`} className="rounded-pill border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-coral">{v.heading}</a>)}
        </nav>
        <div id="picks" className="scroll-mt-24">
          {c.vibes.map((v) => (
            <section key={v.id} id={v.id} className="mt-12 scroll-mt-24">
              <h2 className="font-display text-3xl">{v.heading}</h2>
              <p className="mt-3 max-w-3xl leading-relaxed text-ink/90">{v.body}</p>
              <p className="mt-4 max-w-3xl rounded-card border border-line bg-card p-4"><strong className="font-semibold">Who should skip this.</strong> {v.skip}</p>
              <LiveTours cityId={c.id} query={v.query} from={`${c.id}-${v.id}`} label={v.cta} />
            </section>
          ))}
        </div>
        <section className="mt-12">
          <h2 className="font-display text-3xl">{c.traps.heading}</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-5">{c.traps.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
        <PlotTwist cityId={c.id} from={`${c.id}-insurance`} />
        <section className="mt-12">
          <h2 className="font-display text-2xl">Keep suffering, educationally</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">{c.links.map((l) => <a key={l.href} href={l.href} className="rounded-card border border-line bg-card p-4 font-semibold hover:border-coral">{l.label} →</a>)}</div>
        </section>
        <Sources list={c.sources} />
      </article>
    </Shell>
  );
}

export function CityArticleView({ slug }: { slug: string }) {
  const a = cityArticle(slug);
  if (!a) return null;
  const c = cityById(a.city);
  const from = `${c.id}-${a.slug}`.slice(0, 60);
  const others = cityArticles.filter((x) => x.city === a.city && x.slug !== a.slug);
  return (
    <Shell primaryAction={{ href: "#tours", label: `Find ${c.name} tours` }}>
      <article className="mx-auto max-w-4xl px-4 pt-10 pb-10">
        <a href={c.path} className="text-sm font-semibold text-coral">Things to do in {c.name}</a>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">{a.title}</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">{a.lead}</p>
        <Byline />
        <AffiliateNotice className="mt-5" />
        {a.sections.map((s) => (
          <section key={s.heading} className="mt-9">
            <h2 className="font-display text-2xl">{s.heading}</h2>
            {s.body.map((p) => <p key={p} className="mt-3 leading-relaxed text-ink/90"><RichText text={p} /></p>)}
          </section>
        ))}
        <section className="mt-10 rounded-card border border-line bg-card p-6">
          <h2 className="font-display text-2xl">Before you pay</h2>
          <ul className="mt-4 space-y-3">{a.checklist.map((i) => <li key={i} className="flex items-start gap-2"><CheckCircle className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden="true" />{i}</li>)}</ul>
        </section>
        <section id="tours" className="mt-10 scroll-mt-24">
          <h2 className="font-display text-2xl">{a.toursHeading}</h2>
          <LiveTours cityId={c.id} query={a.query} from={from} label="Tours and tickets" />
        </section>
        <PlotTwist cityId={c.id} from={from} />
        <section className="mt-12">
          <h2 className="font-display text-2xl">Keep suffering, educationally</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <a href={c.path} className="rounded-card border border-line bg-card p-4 font-semibold hover:border-coral">{c.title} →</a>
            {others.map((o) => <a key={o.slug} href={`/blog/${o.slug}`} className="rounded-card border border-line bg-card p-4 font-semibold hover:border-coral">{o.title} →</a>)}
          </div>
        </section>
        <Sources list={a.sources} />
      </article>
    </Shell>
  );
}

/** Entry points to the city pages, for the English hubs and homepage. */
export function CityGuideLinks({ className = "" }: { className?: string }) {
  return (
    <section className={className} aria-labelledby="city-guides">
      <h2 id="city-guides" className="font-display text-3xl">Cities we have opinions about</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {cities.map((c) => (
          <a key={c.id} href={c.path} className="flex flex-col rounded-card border border-line bg-card p-5 hover:border-coral" data-cta="city-guide">
            <h3 className="font-display text-2xl">{c.name}</h3>
            <p className="mt-2 flex-1 text-sm text-muted">{c.verdict}</p>
            <span className="mt-4 inline-flex items-center gap-1 font-semibold">What to book, what to skip <ArrowRight className="size-4" aria-hidden="true" /></span>
          </a>
        ))}
      </div>
    </section>
  );
}
