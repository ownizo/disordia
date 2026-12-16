import type { ReactNode } from "react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";

const links = [
  { to: "/compare", label: "Compare" },
  { to: "/blog", label: "The mess" },
  { to: "/about", label: "Who we are" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center" onClick={() => setOpen(false)}>
            <img
              src="/disordia-logo.svg"
              alt="Disordia, travel insurance compared"
              width={168}
              height={53}
              className="h-auto w-[8.75rem] max-w-[46vw] sm:w-[10.5rem]"
            />
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm font-medium text-ink/80 hover:text-ink"
                activeProps={{ className: "text-sm font-semibold text-coral" }}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/compare"
              className="rounded-pill bg-coral px-4 py-2 text-sm font-semibold text-coral-ink"
            >
              Compare the chaos
            </Link>
          </nav>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-line md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {open ? (
          <nav className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden">
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-xl px-3 py-3 text-base font-medium"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/compare"
              className="mt-1 rounded-pill bg-coral px-4 py-3 text-center font-semibold text-coral-ink"
              onClick={() => setOpen(false)}
            >
              Compare the chaos
            </Link>
          </nav>
        ) : null}
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-line bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <img src="/disordia-logo.svg" alt="Disordia" width={160} height={50} loading="lazy" className="h-auto w-40 invert" />
            <p className="mt-3 max-w-md text-sm text-paper/80">
              A marketing and information platform for travel insurance. We are not an insurer and not
              your claims department. Policies are sold by HelloSafe, a regulated broker. The jokes are ours.
              The contract is not.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-yolk">Wander</span>
            <Link to="/compare" className="text-paper/80">Compare</Link>
            <Link to="/blog" className="text-paper/80">The unhelpful guides</Link>
            <Link to="/about" className="text-paper/80">About the disorder</Link>
            <Link to="/methodology" className="text-paper/80">How we compare</Link>
            <Link to="/authors/hugo-goncalves" className="text-paper/80">Who writes this</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-yolk">The boring bits</span>
            <Link to="/privacy" className="text-paper/80">Privacy</Link>
            <Link to="/terms" className="text-paper/80">Terms</Link>
            <a href="mailto:info@disordia.com" className="text-paper/80">info@disordia.com</a>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-8 text-xs text-paper/60">
          Operated by Ownizo, Unipessoal Lda. (NIPC 517169029, Lisbon, Portugal). Disordia is a marketing site and
          does not act as an insurance intermediary. Comparison and purchase run on HelloSafe SAS, ORIAS no. 21008038.
          You pay the insurer’s price. We may be paid a commission by HelloSafe. That does not buy a better
          place in the list.
        </p>
      </footer>
    </div>
  );
}
