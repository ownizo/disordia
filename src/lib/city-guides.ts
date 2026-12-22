import data from "./content/city-guides.json";
import type { Lang } from "./i18n";
import { alternates, canonical, jsonLd, ORGANIZATION, SITE_URL } from "./seo";
import { PERSON } from "./author";

// The Spanish pages are written for Spanish readers, not translated line by line. Bali and the two articles are English only for now.
type Source = { title: string; url: string };
export type Vibe = { id: string; heading: string; body: string; skip: string; match?: string; query: string; cta: string };
export type City = {
  id: string; name: string; path: string; places: string[]; title: string; seoTitle: string; description: string; verdict: string;
  vibes: Vibe[]; traps: { heading: string; items: string[] };
  insurance: { title: string; body: string; cta: string };
  links: { href: string; label: string }[]; sources: Source[];
};
export type CityArticle = {
  slug: string; city: string; title: string; seoTitle: string; description: string; lead: string;
  sections: { heading: string; body: string[] }[]; checklist: string[]; query: string; toursHeading: string; sources: Source[];
};
export const CITY_DATE = "2026-12-22";
export const cities = data.cities as City[];
export const cityArticles = data.articles as CityArticle[];
const citiesEs = data.es as City[];
export const citiesFor = (lang: Lang) => (lang === "es" ? citiesEs : cities);
export const cityById = (id: string, lang: Lang = "en") => citiesFor(lang).find((c) => c.id === id)!;
/** Viator's text search mixes destinations (a Maui surf lesson for "Bali surf"): keep listings that are really there. */
export const inPlaces = (places: string[], item: { title: string; url: string | null }) => {
  const text = `${item.url?.match(/\/tours\/([^/]+)\//)?.[1]?.replace(/-/g, " ") ?? ""} ${item.title}`;
  return places.some((p) => new RegExp(`(^|[^\\p{L}])${p.replace(/-/g, "[- ]")}($|[^\\p{L}])`, "iu").test(text));
};
export const cityArticle = (slug: string) => cityArticles.find((a) => a.slug === slug);

/** Place names used in the regional guides → our own page about them, when there is one in that language. */
export const placePage = (lang: Lang, name: string): string | undefined => {
  const id = cities.find((c) => c.name === name)?.id;
  const path = id && citiesFor(lang).find((c) => c.id === id)?.path;
  return path || (lang === "en" && name === "Sintra" ? "/blog/sintra-day-trip-without-crying" : undefined);
};

const pageTitle = (t: string) => (t.length <= 49 ? `${t} · Disordia` : t);

function head(path: string, p: { title: string; seoTitle: string; description: string; sources: Source[] }, type: "Article" | "CollectionPage", crumbs: [string, string][], lang: Lang = "en", pair: (string | undefined)[] = []) {
  return {
    meta: [{ title: pageTitle(p.seoTitle) }, { name: "description", content: p.description }, { property: "og:type", content: "article" }],
    links: [canonical(path), ...alternates(pair[0], pair[1])],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": type, "@id": `${SITE_URL}${path}#page`, url: `${SITE_URL}${path}`, name: p.title, headline: p.title, description: p.description,
            inLanguage: lang, datePublished: CITY_DATE, dateModified: CITY_DATE, author: ORGANIZATION, editor: PERSON, publisher: ORGANIZATION, citation: p.sources.map((s) => s.url),
          },
          { "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${item}` })) },
        ],
      }),
    ],
  };
}
export const cityHead = (id: string, lang: Lang = "en") => {
  const c = cityById(id, lang);
  const crumbs: [string, string][] = lang === "es" ? [["Inicio", "/es"], ["Experiencias", "/es/experiencias"], [c.name, c.path]] : [["Home", "/"], ["Experiences", "/experiences"], [c.name, c.path]];
  return head(c.path, c, "CollectionPage", crumbs, lang, [cityById(id)?.path, cityById(id, "es")?.path]);
};
export const cityArticleHead = (slug: string) => {
  const a = cityArticle(slug);
  if (!a) return undefined;
  const c = cityById(a.city);
  return head(`/blog/${a.slug}`, a, "Article", [["Home", "/"], [c.name, c.path], [a.title, `/blog/${a.slug}`]]);
};
