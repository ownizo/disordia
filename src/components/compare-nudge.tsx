import { Link } from "@tanstack/react-router";
import { fromPrice, useFromAmount } from "@/lib/from-price";

export function FromPrice({ tone = "ink" }: { tone?: "ink" | "paper" }) {
  const muted = tone === "paper" ? "text-paper/70" : "text-muted";
  const amount = useFromAmount();
  return (
    <p className={`text-sm ${muted}`}>
      From <span className="font-semibold">{amount}</span> for {fromPrice.trip}. That is the lobby, not your floor.{" "}
      {fromPrice.source}, {fromPrice.asOf}. The widget prices the trip you actually type.
    </p>
  );
}

/** anchor: id of the comparison further down the same page (guides keep the reader on the page). */
export function InlineCompare({ anchor }: { anchor?: string }) {
  const cls = "mt-3 inline-flex rounded-pill bg-ink px-4 py-2 text-sm font-semibold text-paper";
  return (
    <aside className="my-2 rounded-card border border-line bg-yolk/40 p-4">
      <p className="font-display text-2xl">Pause the bit. Price the trip.</p>
      <FromPrice />
      {anchor ? (
        <a href={`#${anchor}`} className={cls}>
          See what this trip actually costs
        </a>
      ) : (
        <Link to="/compare" className={cls}>
          See what this trip actually costs
        </Link>
      )}
    </aside>
  );
}

export function CompareBar({ anchor }: { anchor?: string }) {
  const amount = useFromAmount();
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink px-4 py-3 text-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <p className="text-sm">
          From <span className="font-semibold text-yolk">{amount}</span> if the holiday behaves.
          <span className="hidden text-paper/70 sm:inline"> Yours might not.</span>
        </p>
        {anchor ? (
          <a href={`#${anchor}`} className="shrink-0 rounded-pill bg-yolk px-4 py-2 text-sm font-semibold text-yolk-ink">
            Price my trip
          </a>
        ) : (
          <Link to="/compare" className="shrink-0 rounded-pill bg-yolk px-4 py-2 text-sm font-semibold text-yolk-ink">
            See the damage
          </Link>
        )}
      </div>
    </div>
  );
}
