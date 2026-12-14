import { Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export function NotFoundPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">404</p>
        <h1 className="mt-2 font-display text-4xl">This page missed its connection.</h1>
        <p className="mt-4 text-muted">The link is wrong or the page moved. The comparison is still where we left it.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/compare" className="inline-flex rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
            Compare travel insurance
          </Link>
          <Link to="/" className="inline-flex rounded-pill border border-line bg-card px-5 py-3 text-sm font-semibold">
            Home
          </Link>
        </div>
      </div>
    </Shell>
  );
}
