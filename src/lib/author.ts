import { SITE_URL } from "@/lib/seo";

// The one real person who writes and checks the guides. Keep this true:
// no invented personas, no credentials that cannot be shown.
export const AUTHOR = {
  slug: "hugo-goncalves",
  name: "Hugo Gonçalves",
  role: "Editor and chief worrier",
  short:
    "Twenty-plus years in tourism, now in insurance. Writes the guides, checks the limits, and still reads the excess first.",
  /** Public profiles that prove the person exists. Add the LinkedIn URL here when confirmed. */
  sameAs: [] as string[],
};

export const AUTHOR_PATH = "/authors/hugo-goncalves" as const;

export const PERSON = {
  "@type": "Person",
  "@id": `${SITE_URL}${AUTHOR_PATH}#person`,
  name: AUTHOR.name,
  url: `${SITE_URL}${AUTHOR_PATH}`,
  jobTitle: "Editor, Disordia",
  knowsAbout: ["Travel insurance", "Tourism and hospitality", "Insurance distribution"],
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "Professional qualifications",
    recognizedBy: { "@type": "Organization", name: "Chartered Insurance Institute", url: "https://www.cii.co.uk/" },
  },
  worksFor: { "@id": `${SITE_URL}/#org` },
  ...(AUTHOR.sameAs.length ? { sameAs: AUTHOR.sameAs } : {}),
};
