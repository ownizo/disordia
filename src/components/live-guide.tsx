import { ArrowRight } from "lucide-react";
import { Shell } from "@/components/shell";
import { AffiliateNotice } from "@/components/affiliate-notice";
import { CompareBar } from "@/components/compare-nudge";
import { LiveTours } from "@/components/live-tours";
import { RichText } from "@/components/rich-text";
import { WidgetSlot } from "@/components/widget-slot";
import { AUTHOR, AUTHOR_PATH } from "@/lib/author";
import { dateLabel, topicLabel, type Lang } from "@/lib/i18n";
import { LIVE_DATE, liveGuide, livePair, livePath, liveGuides } from "@/lib/live-guides";

const COPY = {
  en: { hub: "/blog", all: "All guides", by: "By", published: "Published", updated: "Updated", how: "How we write", skip: "Who should skip this.", tours: "See the picks", toursNote: "Live listings, prices and reviews come from Viator, which takes the booking and handles refunds.", insure: "Compare prices", kicker: "Done laughing? Compare the repair.", inputs: "Enter where you live, where you are going, the dates and the ages. Prices are live and come from HelloSafe, the broker that sells the policies. This guide is general information, not a policy.", next: "Keep suffering, educationally", sources: "Where we checked", quiet: "Compare cover for your trip" },
  es: { hub: "/es/blog", all: "Todas las guías", by: "Por", published: "Publicado", updated: "Actualizado", how: "Cómo escribimos (EN)", skip: "Quién debería saltárselo.", tours: "Ver las propuestas", toursNote: "Las fichas, los precios y las opiniones son de Viator, que gestiona la reserva y los reembolsos.", insure: "Comparar precios", kicker: "¿Ya te has reído? Compara el arreglo.", inputs: "Indica dónde vives, adónde vas, las fechas y las edades. Los precios son reales y vienen de HelloSafe, el corredor que vende las pólizas. Esta guía es información general, no una póliza.", next: "Sigue sufriendo, pero aprendiendo", sources: "Dónde lo comprobamos", quiet: "Compara coberturas para tu viaje" },
} as const;

export function LiveGuideView({ lang, slug }: { lang: Lang; slug: string }) {
  const g = liveGuide(lang, slug);
  if (!g) return null;
  const c = COPY[lang], pair = livePair(g), serious = g.key === "mental-health";
  const campaign = `${lang === "es" ? "es-" : ""}blog-${g.slug}`;
  return (
    <Shell lang={lang} alternate={pair ? livePath(pair) : undefined} primaryAction={g.tours ? { href: "#tours", label: c.tours } : { href: "#price", label: c.insure }}>
      <article className="mx-auto max-w-3xl px-4 pt-10">
        <a href={c.hub} className="text-sm font-semibold text-coral">{c.all}</a>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">{topicLabel(g.topic, lang)}</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">{g.title}</h1>
        <p className="mt-4 text-lg text-muted">{g.dek}</p>
        <p className="mt-4 text-sm text-muted">
          {c.by} <a href={AUTHOR_PATH} className="font-semibold text-ink underline">{AUTHOR.name}</a> · {c.published} {dateLabel(g.date, lang)} · {c.updated} <time dateTime={LIVE_DATE}>{dateLabel("22 Dec 2026", lang)}</time> · <a href="/methodology" className="underline">{c.how}</a>
        </p>
        <AffiliateNotice lang={lang} className="mt-5" />
        <div className="mt-8 space-y-4 leading-relaxed">
          {g.paragraphs.map((p) => <p key={p}><RichText text={p} /></p>)}
        </div>
      </article>

      {g.tours ? (
        <section id="tours" className="mx-auto mt-12 max-w-5xl scroll-mt-24 px-4" aria-labelledby="tours-title">
          <h2 id="tours-title" className="font-display text-3xl">{g.tours.heading}</h2>
          <AffiliateNotice lang={lang} short className="mt-3" />
          {g.tours.picks.map((p) => (
            <div key={p.id} className="mt-9">
              <h3 className="font-display text-2xl">{p.title}</h3>
              <p className="mt-2 max-w-3xl leading-relaxed text-ink/90">{p.body}</p>
              <p className="mt-3 max-w-3xl rounded-card border border-line bg-card p-4"><strong className="font-semibold">{c.skip}</strong> {p.skip}</p>
              <LiveTours places={p.places} match={p.match} query={p.query} from={`guide-${g.key}--${p.id}`} label={p.cta} lang={lang} limit={2} />
            </div>
          ))}
          <p className="mt-6 text-sm text-muted">{c.toursNote}</p>
        </section>
      ) : null}

      <section id="price" className="mx-auto mt-14 max-w-5xl scroll-mt-20 px-4">
        <div className="rounded-card bg-ink p-5 text-paper md:p-8">
          {serious ? null : <p className="text-xs font-semibold uppercase tracking-wide text-yolk">{c.kicker}</p>}
          <h2 className="mt-2 font-display text-3xl">{serious ? c.quiet : g.cta}</h2>
          <p className="mt-2 max-w-2xl text-sm text-paper/85">{c.inputs}</p>
          <div className="mt-5 text-ink"><WidgetSlot lang={lang} intent={g.intent} campaign={campaign} /></div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-24 pt-12">
        <h2 className="font-display text-2xl">{c.next}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {g.links.map((l) => <a key={l.href} href={l.href} className="rounded-card border border-line bg-card p-4 font-semibold hover:border-coral">{l.label} →</a>)}
        </div>
        {g.sources.length ? (
          <>
            <h2 className="mt-10 font-display text-xl">{c.sources}</h2>
            <ul className="mt-3 space-y-2 text-sm">{g.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.title}</a></li>)}</ul>
          </>
        ) : null}
      </section>
      <CompareBar anchor="price" lang={lang} />
    </Shell>
  );
}

/** Links to the live event guides, for the guide hubs. */
export function LiveGuideLinks({ lang, className = "" }: { lang: Lang; className?: string }) {
  const list = liveGuides.filter((g) => g.lang === lang);
  return (
    <section className={className} aria-labelledby="live-guides">
      <h2 id="live-guides" className="font-display text-3xl">{lang === "es" ? "Eventos de 2027 y preguntas incómodas" : "2027 events and awkward questions"}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((g) => (
          <a key={g.slug} href={livePath(g)} className="flex flex-col rounded-card border border-line bg-card p-5 hover:border-coral">
            <h3 className="font-display text-xl">{g.title}</h3>
            <p className="mt-2 flex-1 text-sm text-muted">{g.dek}</p>
            <span className="mt-4 inline-flex items-center gap-1 font-semibold">{lang === "es" ? "Leer la guía" : "Read the guide"} <ArrowRight className="size-4" aria-hidden="true" /></span>
          </a>
        ))}
      </div>
    </section>
  );
}
