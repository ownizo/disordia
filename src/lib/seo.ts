// Canonical URLs and schema.org data for the page heads.
export const SITE_URL = "https://disordia.com";

export const canonical = (path: string) => ({ rel: "canonical", href: `${SITE_URL}${path === "/" ? "/" : path.replace(/\/$/, "")}` });

export const jsonLd = (data: unknown) => ({ type: "application/ld+json", children: JSON.stringify(data) });

export const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: "Disordia",
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.svg`,
  description:
    "Travel insurance comparison for backpackers, solo travellers and digital nomads, with the jokes left in. Policies are sold by HELLO SAFE SAS, insurance broker, ORIAS 21008038.",
  parentOrganization: { "@type": "Organization", name: "Ownizo, Unipessoal Lda.", address: { "@type": "PostalAddress", addressCountry: "PT" } },
  email: "hello@disordia.com",
};

const MONTHS: Record<string, string> = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
/** "14 Dec 2026" → "2026-12-14" */
export function isoDate(d: string): string | undefined {
  const m = d.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/);
  return m && MONTHS[m[2]] ? `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, "0")}` : undefined;
}
