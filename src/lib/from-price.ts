import { useVisitorCountry } from "@/lib/geo-client";

/**
 * HelloSafe's published short-stay floor, not a quote for a specific trip.
 * HelloSafe shows US visitors dollars and everyone else euros, so the line follows the visitor.
 */
const FLOOR = { US: "$10", default: "€9" } as const;

export const fromPrice = {
  trip: "a short stay",
  asOf: "14 Dec 2026",
  source: "HelloSafe's public starting price",
} as const;

export function useFromAmount(): string {
  const country = useVisitorCountry();
  return country === "US" ? FLOOR.US : FLOOR.default;
}
