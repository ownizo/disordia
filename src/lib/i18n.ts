// Two languages: English (default, no prefix) and Spanish (/es). No automatic redirects:
// search engines crawl from the US, so every page stays reachable in both languages and the
// visitor's country only decides which language we *suggest* (see LanguageNudge).
export type Lang = "en" | "es";

/** Countries where Spanish is the main language (ISO 3166-1 alpha-2). */
export const SPANISH_COUNTRIES = new Set([
  "ES", "MX", "AR", "CO", "CL", "PE", "VE", "EC", "GT", "CU", "BO", "DO", "HN", "PY", "SV", "NI", "CR", "PA", "UY", "PR", "GQ",
]);

export const langFromPath = (pathname: string): Lang => (/^\/es(\/|$)/.test(pathname) ? "es" : "en");

const REGION_ES: Record<string, string> = {
  All: "Todo",
  Asia: "Asia",
  Americas: "América",
  Europe: "Europa",
  Africa: "África",
  Oceania: "Oceanía",
  Global: "Global",
};

const TOPIC_ES: Record<string, string> = {
  All: "Todo",
  Backpacking: "Mochileros",
  Nomads: "Nómadas",
  Adventure: "Aventura",
  Destinations: "Destinos",
  Bags: "Equipaje",
  Medical: "Médico",
  Cancellation: "Cancelación",
  Paperwork: "Papeleo",
  Events: "Festivales y eventos",
  Answers: "¿Lo cubre?",
};

export const regionLabel = (r: string, lang: Lang) => (lang === "es" ? REGION_ES[r] ?? r : r);
export const topicLabel = (t: string, lang: Lang) => (lang === "es" ? TOPIC_ES[t] ?? t : t === "Events" ? "Festivals & events" : t === "Answers" ? "Does it cover…?" : t);

const MONTHS_ES: Record<string, string> = {
  Jan: "ene", Feb: "feb", Mar: "mar", Apr: "abr", May: "may", Jun: "jun", Jul: "jul", Aug: "ago", Sep: "sept", Oct: "oct", Nov: "nov", Dec: "dic",
};
/** "16 Dec 2026" → "16 dic 2026" */
export const dateLabel = (d: string, lang: Lang) =>
  lang === "es" ? d.replace(/\b([A-Z][a-z]{2})\b/, (m) => MONTHS_ES[m] ?? m) : d;
