import data from "./content/live-guides.json";
import type { Lang } from "./i18n";
import type { Intent } from "./intents";
import { PERSON } from "./author";
import { alternates, canonical, isoDate, jsonLd, ORGANIZATION, SITE_URL } from "./seo";

/** Event and "does it cover" guides kept live because they rank: text, curated Viator picks and the insurance comparison. */
export type Pick = { id: string; title: string; body: string; skip: string; query: string; places: string[]; match?: string; cta: string };
export type LiveGuide = {
  lang: Lang; slug: string; key: string; title: string; seoTitle: string; description: string; dek: string; topic: string; region: string; date: string;
  intent: Intent; cta: string; paragraphs: string[]; tours: { heading: string; picks: Pick[] } | null; links: { href: string; label: string }[]; sources: { title: string; url: string }[];
};
export const LIVE_DATE = "2026-12-22";
export const liveGuides = data as unknown as LiveGuide[];
export const liveGuide = (lang: Lang, slug: string) => liveGuides.find((g) => g.lang === lang && g.slug === slug);
const hub = { en: "/blog", es: "/es/blog" } as const;
export const livePath = (g: LiveGuide) => `${hub[g.lang]}/${g.slug}`;
/** The same guide in the other language, when both are live. */
export const livePair = (g: LiveGuide) => liveGuides.find((o) => o.lang !== g.lang && o.key === g.key);

export function liveGuideHead(lang: Lang, slug: string) {
  const g = liveGuide(lang, slug);
  if (!g) return undefined;
  const path = livePath(g), pair = livePair(g), url = SITE_URL + path;
  const byLang = pair ? { [g.lang]: path, [pair.lang]: livePath(pair) } : {};
  return {
    meta: [{ title: g.seoTitle.length <= 49 ? `${g.seoTitle} · Disordia` : g.seoTitle }, { name: "description", content: g.description }, { property: "og:type", content: "article" }],
    links: [canonical(path), ...alternates(byLang.en, byLang.es)],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "BlogPosting", headline: g.title, description: g.description, url, mainEntityOfPage: url, inLanguage: lang, datePublished: isoDate(g.date), dateModified: LIVE_DATE, author: PERSON, publisher: ORGANIZATION, image: `${SITE_URL}/og.jpg`, ...(g.sources.length ? { citation: g.sources.map((s) => s.url) } : {}) },
          { "@type": "BreadcrumbList", itemListElement: [[lang === "es" ? "Inicio" : "Home", lang === "es" ? "/es" : "/"], [lang === "es" ? "Guías" : "Guides", hub[lang]], [g.title, path]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + item })) },
        ],
      }),
    ],
  };
}
