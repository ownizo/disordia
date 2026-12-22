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
  logo: `${SITE_URL}/favicon.svg`,
  description:
    "Tours, tickets, day trips and airport transfers for independent travellers, friends, backpackers and Gen Z. Optional travel insurance comparison. Policies are sold by HELLO SAFE SAS, insurance broker, ORIAS 21008038. Experiences are sold by Viator.",
  parentOrganization: { "@type": "Organization", name: "Ownizo, Unipessoal Lda.", address: { "@type": "PostalAddress", addressCountry: "PT" } },
  email: "info@disordia.com",
};

const MONTHS: Record<string, string> = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
/** "14 Dec 2026" → "2026-12-14" */
export function isoDate(d: string): string | undefined {
  const m = d.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/);
  return m && MONTHS[m[2]] ? `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, "0")}` : undefined;
}

/** Home > page breadcrumb plus the page itself, for the simple top-level pages. */
export function pageGraph(type: string, path: string, name: string, description: string, extra: Record<string, unknown> = {}) {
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
        isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: "Disordia" },
        publisher: { "@id": `${SITE_URL}/#org` },
        ...extra,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  });
}

