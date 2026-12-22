import { useState } from "react";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Shell } from "@/components/shell";
import { LiveTours } from "@/components/live-tours";
import { AffiliateNotice } from "@/components/affiliate-notice";
import { RichText } from "@/components/rich-text";
import { AUTHOR, AUTHOR_PATH } from "@/lib/author";
import { citiesFor, cityArticle, cityArticles, cityById, CITY_DATE } from "@/lib/city-guides";
import { experienceHubs } from "@/lib/experience-editorial";
import type { Lang } from "@/lib/i18n";

const COPY = {
  en: { hub: "Experiences", find: (n: string) => `Find ${n} tours`, jump: "Jump to", skip: "Who should skip this.", role: AUTHOR.role, pending: "Individual review pending", checked: "Sources consulted", next: "Keep suffering, educationally", sources: "Where we checked", rules: "Rules, opening days and prices change. Confirm on the official site and on the Viator listing before paying. Viator handles payment, tickets, changes and refunds.", seller: "Policies are sold by HelloSafe SAS, an insurance broker (ORIAS 21008038). Disordia is a marketing site, not an intermediary. Cover, limits and exclusions are whatever the policy says.", cities: "Cities we have opinions about", read: "What to book, what to skip" },
  es: { hub: "Experiencias", find: (n: string) => `Tours en ${n}`, jump: "Ir a", skip: "Quién debería saltárselo.", role: "Responsable de revisión editorial", pending: "Revisión individual pendiente", checked: "Fuentes consultadas", next: "Sigue sufriendo, pero aprendiendo", sources: "Dónde lo comprobamos", rules: "Las normas, los horarios y los precios cambian. Confírmalos en la web oficial y en la ficha de Viator antes de pagar. Viator gestiona pagos, entradas, cambios y reembolsos.", seller: "Las pólizas las vende HelloSafe SAS, corredor de seguros (ORIAS 21008038). Disordia es un sitio de marketing, no un intermediario. Coberturas, límites y exclusiones son los que diga la póliza.", cities: "Ciudades sobre las que tenemos opinión", read: "Qué reservar, qué saltarse" },
} as const;
const insuranceHref = (lang: Lang, from: string) => (lang === "es" ? "/es#comparar" : `/compare?from=${from}`);

function Byline({ lang = "en" }: { lang?: Lang }) {
  const t = COPY[lang];
  return (
    <div className="mt-5 flex items-center gap-3 text-sm text-muted">
      <img src="/images/hugo-goncalves-avatar.webp" alt={AUTHOR.name} width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
      <div>
        <p>{t.role}: <a href={AUTHOR_PATH} className="font-semibold text-ink underline">{AUTHOR.name}</a></p>
        <p>{t.pending} · {t.checked}: <time dateTime={CITY_DATE}>{CITY_DATE}</time></p>
      </div>
    </div>
  );
}

function PlotTwist({ cityId, from, lang = "en" }: { cityId: string; from: string; lang?: Lang }) {
  const c = cityById(cityId, lang);
  return (
    <aside className="mt-12 rounded-card bg-ink p-6 text-paper md:p-8" aria-labelledby="plot-twist">
      <h2 id="plot-twist" className="font-display text-3xl text-yolk">{c.insurance.title}</h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-paper/90">{c.insurance.body}</p>
      <a href={insuranceHref(lang, from)} className="dz-primary mt-5 w-full sm:w-auto" data-cta="city-insurance" data-event="click_hellosafe" data-from={from} data-source={from}>
        {c.insurance.cta} <ArrowRight className="size-4" aria-hidden="true" />
      </a>
      <p className="mt-3 text-xs text-paper/70">{COPY[lang].seller}</p>
    </aside>
  );
}

function Sources({ list, lang = "en" }: { list: { title: string; url: string }[]; lang?: Lang }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-xl">{COPY[lang].sources}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {list.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.title}</a></li>)}
      </ul>
      <p className="mt-4 max-w-3xl text-sm text-muted">{COPY[lang].rules}</p>
    </section>
  );
}

export function CityGuideView({ id, lang = "en" }: { id: string; lang?: Lang }) {
  const c = cityById(id, lang);
  const t = COPY[lang];
  const from = lang === "es" ? `es-${c.id}` : c.id;
  return (
    <Shell lang={lang} alternatives={{ en: cityById(id)?.path, es: cityById(id, "es")?.path ?? experienceHubs.es }} primaryAction={{ href: "#picks", label: t.find(c.name) }}>
      <article className="mx-auto max-w-6xl px-4 pt-10 pb-10">
        <a href={experienceHubs[lang]} className="text-sm font-semibold text-coral">{t.hub} / {c.name}</a>
        <h1 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">{c.title}</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">{c.verdict}</p>
        <Byline lang={lang} />
        <AffiliateNotice lang={lang} className="mt-5" />
        <nav className="mt-6 flex flex-wrap gap-2" aria-label={t.jump}>
          {c.vibes.map((v) => <a key={v.id} href={`#${v.id}`} className="rounded-pill border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-coral">{v.heading}</a>)}
        </nav>
        <div id="picks" className="scroll-mt-24">
          {c.vibes.map((v) => (
            <section key={v.id} id={v.id} className="mt-12 scroll-mt-24">
              <h2 className="font-display text-3xl">{v.heading}</h2>
              <p className="mt-3 max-w-3xl leading-relaxed text-ink/90">{v.body}</p>
              <p className="mt-4 max-w-3xl rounded-card border border-line bg-card p-4"><strong className="font-semibold">{t.skip}</strong> {v.skip}</p>
              <LiveTours places={c.places} match={v.match} query={v.query} from={`${from}-${v.id}`} label={v.cta} lang={lang} />
            </section>
          ))}
        </div>
        <section className="mt-12">
          <h2 className="font-display text-3xl">{c.traps.heading}</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-5">{c.traps.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
        <PlotTwist cityId={c.id} from={`${from}-insurance`} lang={lang} />
        <section className="mt-12">
          <h2 className="font-display text-2xl">{t.next}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">{c.links.map((l) => <a key={l.href} href={l.href} className="rounded-card border border-line bg-card p-4 font-semibold hover:border-coral">{l.label} →</a>)}</div>
        </section>
        <Sources list={c.sources} lang={lang} />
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
          <LiveTours places={c.places} query={a.query} from={from} label="Tours and tickets" />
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

/** Homepage: the city pages first, then bookable tours for the city the visitor picks. */
export function HomeCities({ lang }: { lang: Lang }) {
  const list = citiesFor(lang);
  const [id, setId] = useState(list[0].id);
  const c = cityById(id, lang), v = c.vibes.find((x) => x.id === "food" || x.id === "tapas") ?? c.vibes[0];
  return (
    <section id="cities" className="mx-auto mt-8 max-w-6xl scroll-mt-24 px-4">
      <AffiliateNotice lang={lang} className="mb-6" />
      <CityGuideLinks lang={lang} />
      <h2 className="mt-12 font-display text-3xl">{lang === "es" ? "Reservable ahora mismo" : "Bookable right now"}</h2>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={lang === "es" ? "Ciudad" : "City"}>
        {list.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={`min-h-11 rounded-pill border px-4 text-sm font-semibold ${x.id === id ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-coral"}`}>{x.name}</button>
        ))}
      </div>
      <LiveTours key={id} places={c.places} match={v.match} query={v.query} from={`${lang === "es" ? "es-" : ""}${id}-home`} label={v.cta} lang={lang} />
    </section>
  );
}

/** Entry points to the city pages, for the hubs and homepages. */
export function CityGuideLinks({ className = "", lang = "en" }: { className?: string; lang?: Lang }) {
  const t = COPY[lang];
  return (
    <section className={className} aria-labelledby="city-guides">
      <h2 id="city-guides" className="font-display text-3xl">{t.cities}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {citiesFor(lang).map((c) => (
          <a key={c.id} href={c.path} className="flex flex-col rounded-card border border-line bg-card p-5 hover:border-coral" data-cta="city-guide">
            <h3 className="font-display text-2xl">{c.name}</h3>
            <p className="mt-2 flex-1 text-sm text-muted">{c.verdict}</p>
            <span className="mt-4 inline-flex items-center gap-1 font-semibold">{t.read} <ArrowRight className="size-4" aria-hidden="true" /></span>
          </a>
        ))}
      </div>
    </section>
  );
}
