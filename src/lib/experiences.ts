// Client-side helpers for the Viator-powered "Things to do" section.
import { useEffect, useState } from "react";
import { visitorCountry } from "@/lib/geo-client";

export type ExperienceCard = {
  code: string;
  title: string;
  blurb: string;
  image: string | null;
  rating: number | null;
  reviews: number;
  duration: string | null;
  price: number | null;
  priceBefore: number | null;
  currency: string;
  url: string | null;
  flags: string[];
};

export type ExperienceDetail = ExperienceCard & {
  description: string;
  images: string[];
  inclusions: string[];
  exclusions: string[];
  info: string[];
  cancellation: string | null;
  meetingPoint: string | null;
  pickup: string | null;
  ticket: string | null;
  perPerson: boolean;
  languages: string[];
};

export type DestinationHit = { id: string; name: string; path: string; type?: string };

export const CURRENCIES = ["EUR", "USD", "GBP", "AUD", "CAD", "NZD", "CHF", "BRL", "MXN", "JPY"] as const;

const COUNTRY_CURRENCY: Record<string, string> = {
  US: "USD", GB: "GBP", AU: "AUD", CA: "CAD", NZ: "NZD", CH: "CHF", BR: "BRL", MX: "MXN", JP: "JPY",
};

const CUR_KEY = "dz-currency";

/** Visitor currency: saved choice, else from geolocation, else EUR. */
export function useCurrency(): [string, (c: string) => void] {
  const [cur, setCur] = useState("EUR");
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(CUR_KEY);
    } catch {
      /* storage unavailable */
    }
    if (saved && (CURRENCIES as readonly string[]).includes(saved)) {
      setCur(saved);
      return;
    }
    void visitorCountry().then((c) => c && COUNTRY_CURRENCY[c] && setCur(COUNTRY_CURRENCY[c]));
  }, []);
  const set = (c: string) => {
    setCur(c);
    try {
      localStorage.setItem(CUR_KEY, c);
    } catch {
      /* storage unavailable */
    }
  };
  return [cur, set];
}

export function money(amount: number | null, currency: string): string | null {
  if (amount == null) return null;
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: amount < 100 ? 2 : 0 }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(0)}`;
  }
}

export const FLAG_LABELS: Record<string, string> = {
  FREE_CANCELLATION: "Free cancellation",
  SKIP_THE_LINE: "Skip the line",
  PRIVATE_TOUR: "Private",
  SPECIAL_OFFER: "Deal",
  LIKELY_TO_SELL_OUT: "Selling out",
  NEW_ON_VIATOR: "New",
};

/** Categories exposed as quick filters. Each one is a free-text search inside the destination. */
export const POPULAR = [
  { name: "Lisbon", emoji: "🚋" },
  { name: "Bangkok", emoji: "🛺" },
  { name: "Bali", emoji: "🌋" },
  { name: "Barcelona", emoji: "🥘" },
  { name: "Mexico City", emoji: "🌮" },
  { name: "Reykjavik", emoji: "🧊" },
  { name: "Cusco", emoji: "🦙" },
  { name: "Hanoi", emoji: "🛵" },
  { name: "Cape Town", emoji: "🐧" },
  { name: "New York City", emoji: "🗽" },
  { name: "Tokyo", emoji: "🍜" },
  { name: "Marrakech", emoji: "🐪" },
] as const;
