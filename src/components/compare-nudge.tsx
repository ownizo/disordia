import { Link } from "@tanstack/react-router";
import { fromPrice, useFromAmount } from "@/lib/from-price";
import { dateLabel, type Lang } from "@/lib/i18n";

export function FromPrice({ tone = "ink", lang = "en" }: { tone?: "ink" | "paper"; lang?: Lang }) {
  const muted = tone === "paper" ? "text-paper/70" : "text-muted";
  const amount = useFromAmount(lang);
  if (lang === "es") {
    return (
      <p className={`text-sm ${muted}`}>
        Desde <span className="font-semibold">{amount}</span> para una estancia corta. Eso es el vestíbulo, no tu planta.{" "}
        Precio de partida público de HelloSafe, {dateLabel(fromPrice.asOf, "es")}. El comparador cotiza el viaje que escribas de verdad.
      </p>
    );
  }
  return (
    <p className={`text-sm ${muted}`}>
      From <span className="font-semibold">{amount}</span> for {fromPrice.trip}. That is the lobby, not your floor.{" "}
      {fromPrice.source}, {fromPrice.asOf}. The widget prices the trip you actually type.
    </p>
  );
}

/** anchor: id of the comparison further down the same page (guides keep the reader on the page). */
export function InlineCompare({ anchor, lang = "en" }: { anchor?: string; lang?: Lang }) {
  const cls = "mt-3 inline-flex rounded-pill bg-ink px-4 py-2 text-sm font-semibold text-paper";
  const es = lang === "es";
  const label = es ? "Ver lo que cuesta este viaje de verdad" : "See what this trip actually costs";
  return (
    <aside className="my-2 rounded-card border border-line bg-yolk/40 p-4">
      <p className="font-display text-2xl">{es ? "Pausa el chiste. Cotiza el viaje." : "Pause the bit. Price the trip."}</p>
      <FromPrice lang={lang} />
      {anchor ? (
        <a href={`#${anchor}`} className={cls}>
          {label}
        </a>
      ) : (
        <Link to={es ? "/es" : "/compare"} className={cls}>
          {label}
        </Link>
      )}
    </aside>
  );
}

export function CompareBar({ anchor, lang = "en" }: { anchor?: string; lang?: Lang }) {
  const amount = useFromAmount(lang);
  const es = lang === "es";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink px-4 py-3 text-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <p className="text-sm">
          {es ? "Desde" : "From"} <span className="font-semibold text-yolk">{amount}</span>{" "}
          {es ? "si el viaje se porta bien." : "if the holiday behaves."}
          <span className="hidden text-paper/70 sm:inline">{es ? " El tuyo igual no." : " Yours might not."}</span>
        </p>
        {anchor ? (
          <a href={`#${anchor}`} className="shrink-0 rounded-pill bg-yolk px-4 py-2 text-sm font-semibold text-yolk-ink">
            {es ? "Cotizar mi viaje" : "Price my trip"}
          </a>
        ) : (
          <Link to={es ? "/es" : "/compare"} hash={es ? "comparar" : undefined} className="shrink-0 rounded-pill bg-yolk px-4 py-2 text-sm font-semibold text-yolk-ink">
            {es ? "Ver el daño" : "See the damage"}
          </Link>
        )}
      </div>
    </div>
  );
}
