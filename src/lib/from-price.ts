import { useVisitorCountry } from "@/lib/geo-client";
import type { Lang } from "@/lib/i18n";

/**
 * HelloSafe's published short-stay floor, not a quote for a specific trip.
 * HelloSafe shows US visitors dollars and everyone else euros (whatever the page language),
 * so the line follows the visitor's location, and only the number format follows the language.
 */
const FLOOR = {
  en: { US: "$10", default: "€9" },
  es: { US: "10 US$", default: "9 €" },
  fr: { US: "10 $US", default: "9 €" },
} as const;

export const fromPrice = {
  trip: "a short stay",
  asOf: "14 Dec 2026",
  source: "HelloSafe's public starting price",
} as const;

export function useFromAmount(lang: Lang = "en"): string {
  const country = useVisitorCountry();
  return country === "US" ? FLOOR[lang].US : FLOOR[lang].default;
}

