import type { Lang } from "@/lib/i18n";

const COPY: Record<Lang, { label: string; full: string; short: string }> = {
  en: {
    label: "Heads up (the boring legal part):",
    full: "Some links on this page are affiliate links for Viator (tours) and HelloSafe (travel insurance). If you book through them, we may earn a commission at no extra cost to you. Think of it as tipping the person who saved you from a 3-hour tourist trap queue.",
    short: "This is an affiliate listing. If you book on Viator, we may earn a commission at no extra cost to you.",
  },
  es: {
    label: "Aviso rápido (la parte legal aburrida):",
    full: "Algunos enlaces de esta página son de afiliados de Viator (tours) y HelloSafe (seguros). Si reservas a través de ellos, podemos llevarnos una comisión sin que pagues más. Piénsalo como invitar a un café a quien te salvó de una trampa para turistas.",
    short: "Enlace de afiliado: si reservas en Viator, podemos llevarnos una comisión sin que pagues más.",
  },
  fr: {
    label: "À savoir (la partie légale, donc ennuyeuse) :",
    full: "Certains liens de cette page sont des liens affiliés Viator (activités) et HelloSafe (assurance voyage). Si tu réserves en passant par eux, nous pouvons toucher une commission, sans surcoût pour toi. Vois ça comme un café offert à qui t’a évité un piège à touristes.",
    short: "Lien affilié : si tu réserves sur Viator, nous pouvons toucher une commission, sans surcoût pour toi.",
  },
};

/** Commission disclosure. Must sit above the first commercial link or widget of the page, never only in the footer. */
export function AffiliateNotice({ lang = "en", short = false, className = "" }: { lang?: Lang; short?: boolean; className?: string }) {
  const c = COPY[lang];
  return (
    <div className={className} data-affiliate-notice>
      <p className="max-w-3xl text-sm text-muted">
        {short ? c.short : <><strong className="font-semibold text-ink">{c.label}</strong> {c.full}</>}
      </p>
    </div>
  );
}
