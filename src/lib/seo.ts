// Canonical URLs and schema.org data for the page heads.
export const SITE_URL = "https://disordia.com";

export const canonical = (path: string) => ({ rel: "canonical", href: `${SITE_URL}${path === "/" ? "/" : path.replace(/\/$/, "")}` });

/** hreflang links for a page that exists in both languages (x-default = English). An unpaired page gets none. */
export function alternates(enPath?: string, esPath?: string) {
  if (!enPath || !esPath) return [];
  const url = (p: string) => `${SITE_URL}${p === "/" ? "/" : p.replace(/\/$/, "")}`;
  return [["en", enPath], ["es", esPath], ["x-default", enPath]].map(([hrefLang, p]) => ({ rel: "alternate", hrefLang, href: url(p) }));
}

export const jsonLd = (data: unknown) => ({ type: "application/ld+json", children: JSON.stringify(data) });

export const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: "Disordia",
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/images/disordia-logo-512.png`, width: 512, height: 512 },
  description:
    "Tours, tickets, day trips and airport transfers for independent travellers, friends, backpackers and Gen Z. Optional travel insurance comparison. Policies are sold by HELLO SAFE SAS, insurance broker, ORIAS 21008038. Experiences are sold by Viator.",
  parentOrganization: { "@type": "Organization", name: "Ownizo, Unipessoal Lda.", url: "https://ownizo.com", taxID: "517169029", address: { "@type": "PostalAddress", streetAddress: "Av. do Atlântico 16, Esc. 5.07", postalCode: "1990-019", addressLocality: "Lisboa", addressCountry: "PT" } },
  email: "info@disordia.com",
};

/** Once per page, from the root layout. Pages refer to these with @id instead of repeating them. */
export const siteGraph = () =>
  jsonLd({
    "@context": "https://schema.org",
    "@graph": [ORGANIZATION, { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: `${SITE_URL}/`, name: "Disordia", inLanguage: ["en", "es"], publisher: ORG_REF }],
  });
export const ORG_REF = { "@id": `${SITE_URL}/#org` };

/** BreadcrumbList from [name, path] pairs. */
export const breadcrumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
});

/** Article shared by every guide: image, dates, author and editor are what search engines read for rich results. */
export const article = (a: { path: string; headline: string; description: string; lang: "en" | "es"; published: string; modified?: string; author: object; editor?: object; citation?: string[]; section?: string }) => ({
  "@type": "Article",
  "@id": `${SITE_URL}${a.path}#article`,
  mainEntityOfPage: `${SITE_URL}${a.path}`,
  url: `${SITE_URL}${a.path}`,
  headline: a.headline,
  description: a.description,
  image: [`${SITE_URL}/og.jpg`],
  inLanguage: a.lang,
  datePublished: a.published,
  dateModified: a.modified ?? a.published,
  author: a.author,
  ...(a.editor ? { editor: a.editor } : {}),
  publisher: ORGANIZATION,
  isPartOf: { "@id": `${SITE_URL}/#site` },
  ...(a.section ? { articleSection: a.section } : {}),
  ...(a.citation?.length ? { citation: a.citation } : {}),
});
export const homeCrumb = (lang: "en" | "es"): [string, string] => (lang === "es" ? ["Inicio", "/es"] : ["Home", "/"]);

const MONTHS: Record<string, string> = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
/** "14 Dec 2026" → "2026-12-14" */
export function isoDate(d: string): string | undefined {
  const m = d.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/);
  return m && MONTHS[m[2]] ? `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, "0")}` : undefined;
}

/** Home > page breadcrumb plus the page itself, for the simple top-level pages. */
export function pageGraph(type: string, path: string, name: string, description: string, extra: Record<string, unknown> = {}) {
  const lang = extra.inLanguage === "es" ? "es" : "en";
  return jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${SITE_URL}${path}#page`,
        url: `${SITE_URL}${path}`,
        name,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#site` },
        publisher: { "@id": `${SITE_URL}/#org` },
        ...extra,
      },
      breadcrumbs([homeCrumb(lang), [name, path]]),
    ],
  });
}

