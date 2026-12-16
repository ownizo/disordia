import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useVisitorCountry } from "@/lib/geo-client";
import { SPANISH_COUNTRIES, type Lang } from "@/lib/i18n";

const NAV = {
  en: [
    { to: "/compare", label: "Compare" },
    { to: "/experiences", label: "Things to do" },
    { to: "/blog", label: "The mess" },
    { to: "/about", label: "Who we are" },
  ],
  es: [
    { to: "/es", label: "Comparar" },
    { to: "/experiences", label: "Qué hacer" },
    { to: "/es/blog", label: "El desastre" },
    { to: "/about", label: "Quiénes somos" },
  ],
} as const;

const T = {
  en: {
    home: "/",
    cta: "Compare the chaos",
    ctaTo: "/compare",
    logoAlt: "Disordia, travel insurance compared",
    open: "Open menu",
    close: "Close menu",
    switchLabel: "Español",
    switchShort: "ES",
    about:
      "A marketing and information platform for travel insurance. We are not an insurer and not your claims department. Policies are sold by HelloSafe, a regulated broker. The jokes are ours. The contract is not.",
    wander: "Wander",
    boring: "The boring bits",
    legal:
      "Operated by Ownizo, Unipessoal Lda. (NIPC 517169029, Lisbon, Portugal). Disordia is a marketing site and does not act as an insurance intermediary. Comparison and purchase run on HelloSafe SAS, ORIAS no. 21008038. You pay the insurer’s price. We may be paid a commission by HelloSafe. That does not buy a better place in the list.",
  },
  es: {
    home: "/es",
    cta: "Comparar el caos",
    ctaTo: "/es",
    logoAlt: "Disordia, seguros de viaje comparados",
    open: "Abrir menú",
    close: "Cerrar menú",
    switchLabel: "English",
    switchShort: "EN",
    about:
      "Una plataforma de marketing e información sobre seguros de viaje. No somos una aseguradora ni tu departamento de siniestros. Las pólizas las vende HelloSafe, un corredor regulado. Los chistes son nuestros. El contrato, no.",
    wander: "Explora",
    boring: "La parte aburrida",
    legal:
      "Gestionado por Ownizo, Unipessoal Lda. (NIPC 517169029, Lisboa, Portugal). Disordia es un sitio de marketing y no actúa como intermediario de seguros. La comparación y la compra se hacen en HelloSafe SAS, ORIAS n.º 21008038. Pagas el precio de la aseguradora. HelloSafe puede pagarnos una comisión. Eso no compra un mejor puesto en la lista.",
  },
} as const;

/**
 * lang: language of the page. alternate: the same page in the other language, when it exists
 * (otherwise the language switch goes to that language's home page).
 */
export function Shell({ children, lang = "en", alternate }: { children: ReactNode; lang?: Lang; alternate?: string }) {
  const [open, setOpen] = useState(false);
  const t = T[lang];
  const links = NAV[lang];
  const otherHref = alternate ?? (lang === "es" ? "/" : "/es");

  return (
    <div className="min-h-screen bg-paper text-ink">
      <LanguageNudge lang={lang} href={otherHref} hasTranslation={Boolean(alternate)} />
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to={t.home} className="flex items-center" onClick={() => setOpen(false)}>
            <img
              src="/disordia-logo.svg"
              alt={t.logoAlt}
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
                activeOptions={{ exact: item.to === "/es" }}
                className="text-sm font-medium text-ink/80 hover:text-ink"
                activeProps={{ className: "text-sm font-semibold text-coral" }}
              >
                {item.label}
              </Link>
            ))}
            <a href={otherHref} hrefLang={lang === "es" ? "en" : "es"} lang={lang === "es" ? "en" : "es"} className="text-sm font-semibold text-ink/70 hover:text-ink" title={t.switchLabel}>
              {t.switchShort}
            </a>
            <Link to={t.ctaTo} className="rounded-pill bg-coral px-4 py-2 text-sm font-semibold text-coral-ink">
              {t.cta}
            </Link>
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <a href={otherHref} hrefLang={lang === "es" ? "en" : "es"} className="grid size-11 place-items-center rounded-full border border-line text-sm font-semibold" title={t.switchLabel}>
              {t.switchShort}
            </a>
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full border border-line"
              aria-expanded={open}
              aria-label={open ? t.close : t.open}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open ? (
          <nav className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden">
            {links.map((item) => (
              <Link key={item.to} to={item.to} className="rounded-xl px-3 py-3 text-base font-medium" onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
            <Link
              to={t.ctaTo}
              className="mt-1 rounded-pill bg-coral px-4 py-3 text-center font-semibold text-coral-ink"
              onClick={() => setOpen(false)}
            >
              {t.cta}
            </Link>
          </nav>
        ) : null}
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-line bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <img src="/disordia-logo.svg" alt="Disordia" width={160} height={50} loading="lazy" className="h-auto w-40 invert" />
            <p className="mt-3 max-w-md text-sm text-paper/80">{t.about}</p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-yolk">{t.wander}</span>
            {lang === "es" ? (
              <>
                <Link to="/es" className="text-paper/80">Comparar</Link>
                <Link to="/es/blog" className="text-paper/80">Las guías (poco) útiles</Link>
                <Link to="/" className="text-paper/80">Disordia in English</Link>
                <Link to="/methodology" className="text-paper/80">Cómo comparamos (EN)</Link>
                <Link to="/authors/hugo-goncalves" className="text-paper/80">Quién escribe esto</Link>
              </>
            ) : (
              <>
                <Link to="/compare" className="text-paper/80">Compare</Link>
                <Link to="/experiences" className="text-paper/80">Things to do</Link>
                <Link to="/blog" className="text-paper/80">The unhelpful guides</Link>
                <Link to="/about" className="text-paper/80">About the disorder</Link>
                <Link to="/methodology" className="text-paper/80">How we compare</Link>
                <Link to="/authors/hugo-goncalves" className="text-paper/80">Who writes this</Link>
                <Link to="/es" className="text-paper/80">Disordia en español</Link>
              </>
            )}
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-yolk">{t.boring}</span>
            <Link to="/privacy" className="text-paper/80">{lang === "es" ? "Privacidad (EN)" : "Privacy"}</Link>
            <Link to="/terms" className="text-paper/80">{lang === "es" ? "Condiciones (EN)" : "Terms"}</Link>
            <a href="mailto:info@disordia.com" className="text-paper/80">info@disordia.com</a>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-8 text-xs text-paper/60">{t.legal}</p>
      </footer>
    </div>
  );
}

const NUDGE_KEY = "dz-lang-nudge-dismissed";

/**
 * Suggests the other language from the visitor's location, never redirects (crawlers come from the US,
 * and people choose). English pages: shown to visitors in Spanish-speaking countries. Spanish pages:
 * shown to visitors located outside them. Dismissed once, gone for the session.
 */
function LanguageNudge({ lang, href, hasTranslation }: { lang: Lang; href: string; hasTranslation: boolean }) {
  const country = useVisitorCountry();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(NUDGE_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  if (!country || dismissed) return null;
  const spanishCountry = SPANISH_COUNTRIES.has(country);
  if (lang === "en" ? !spanishCountry : spanishCountry) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(NUDGE_KEY, "1");
    } catch {
      /* storage unavailable */
    }
  };

  const text =
    lang === "en"
      ? hasTranslation
        ? "¿Prefieres español? Esta guía también existe en español, con los mismos chistes malos."
        : "¿Prefieres español? Disordia también habla español, con los mismos chistes malos."
      : hasTranslation
        ? "Prefer English? This guide is also in English, with equally bad jokes."
        : "Prefer English? Disordia also speaks English, with equally bad jokes.";

  return (
    <div className="bg-yolk text-yolk-ink" lang={lang === "en" ? "es" : "en"}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-sm">
        <a href={href} hrefLang={lang === "en" ? "es" : "en"} className="font-semibold underline underline-offset-2">
          {text}
        </a>
        <button type="button" onClick={dismiss} className="grid size-8 shrink-0 place-items-center rounded-full" aria-label={lang === "en" ? "Cerrar" : "Close"}>
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
