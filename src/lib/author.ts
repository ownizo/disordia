import { SITE_URL } from "@/lib/seo";

// The editorial reviewer. Do not mark guides reviewed until approved:
// no invented personas, no credentials that cannot be shown.
export const AUTHOR = {
  slug: "hugo-goncalves",
  name: "Hugo Gonçalves",
  role: "Official editorial reviewer",
  short:
    "Twenty-plus years in tourism, now in insurance. Responsible for editorial review, and still reads the excess first.",
  /** Public profiles that prove the person exists. */
  sameAs: ["https://www.linkedin.com/in/hugogon%C3%A7alvestech/"] as string[],
  linkedin: "https://www.linkedin.com/in/hugogon%C3%A7alvestech/",
  photo: "/images/hugo-goncalves-640.jpg",
  photoWebp: "/images/hugo-goncalves-640.webp",
};

export const AUTHOR_PATH = "/authors/hugo-goncalves" as const;

export const PERSON = {
  "@type": "Person",
  "@id": `${SITE_URL}${AUTHOR_PATH}#person`,
  name: AUTHOR.name,
  url: `${SITE_URL}${AUTHOR_PATH}`,
  image: `${SITE_URL}${AUTHOR.photo}`,
  jobTitle: "Official editorial reviewer, Disordia",
  knowsAbout: ["Travel experiences", "Tourism and hospitality", "Travel insurance", "Insurance distribution"],
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "Professional qualifications",
    recognizedBy: { "@type": "Organization", name: "Chartered Insurance Institute", url: "https://www.cii.co.uk/" },
  },
  worksFor: { "@id": `${SITE_URL}/#org` },
  ...(AUTHOR.sameAs.length ? { sameAs: AUTHOR.sameAs } : {}),
};
