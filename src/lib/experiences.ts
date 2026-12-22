// Client-side helpers for the Viator-powered "Things to do" section.
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { visitorCountry } from "@/lib/geo-client";

export type ExperienceCard = {
  code: string;
  title: string;
  /** Title in the visitor's language. `title` stays in English, which the place and activity filters rely on. */
  localTitle?: string;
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
  ageBands: { band: string; startAge: number | null; endAge: number | null; min: number; max: number }[];
  options: { code: string; title: string; description: string }[];
};

export type OptionPrice = {
  optionCode: string;
  startTime: string | null;
  available: boolean;
  reason: string | null;
  total: number | null;
  totalBefore: number | null;
  remaining: number | null;
};

export type Review = { rating: number; title: string; text: string; author: string; date: string; provider: string; photos: string[]; translated: boolean };

export type DestinationHit = { id: string; name: string; path: string; type?: string };

export const CURRENCIES = ["EUR", "USD", "GBP", "AUD", "CAD", "NZD", "CHF", "DKK", "NOK", "SEK", "BRL", "MXN", "JPY", "INR", "ZAR", "HKD", "TWD"] as const;

const COUNTRY_CURRENCY: Record<string, string> = {
  US: "USD", PR: "USD", EC: "USD", SV: "USD", PA: "USD", GB: "GBP", IE: "EUR", AU: "AUD", CA: "CAD", NZ: "NZD",
  CH: "CHF", LI: "CHF", BR: "BRL", MX: "MXN", JP: "JPY", DK: "DKK", NO: "NOK", SE: "SEK", IN: "INR", ZA: "ZAR",
  HK: "HKD", TW: "TWD",
};

const CUR_KEY = "dz-currency";

/** Visitor currency: saved choice, else from geolocation, else EUR. */
export function useCurrency(): [string, (c: string) => void, boolean] {
  const [cur, setCur] = useState("EUR");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(CUR_KEY);
    } catch {
      /* storage unavailable */
    }
    if (saved && (CURRENCIES as readonly string[]).includes(saved)) {
      setCur(saved);
      setReady(true);
      return;
    }
    // Geolocation decides, but never keeps the page waiting more than 1.5 s.
    const t = setTimeout(() => setReady(true), 1500);
    void visitorCountry().then((c) => {
      if (c && COUNTRY_CURRENCY[c]) setCur(COUNTRY_CURRENCY[c]);
      clearTimeout(t);
      setReady(true);
    });
    return () => clearTimeout(t);
  }, []);
  const set = (c: string) => {
    setCur(c);
    try {
      localStorage.setItem(CUR_KEY, c);
    } catch {
      /* storage unavailable */
    }
  };
  return [cur, set, ready];
}

/** "2 days", "3h to 4h" as Viator durations are formatted on the server → Spanish. */
export const durationLabel = (d: string | null, lang: Lang) => (d && lang === "es" ? d.replace(/\bdays\b/g, "días").replace(/\bday\b/g, "día").replace(/ to /g, " a ") : d);

export function money(amount: number | null, currency: string, lang: Lang = "en"): string | null {
  if (amount == null) return null;
  try {
    return new Intl.NumberFormat(lang, { style: "currency", currency, maximumFractionDigits: amount < 100 ? 2 : 0 }).format(amount);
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

/* Card handoff: the list already has the price in the visitor's currency, so the detail page reuses it. */
const CARD_KEY = "dz-exp-cards";
export function rememberCard(card: ExperienceCard) {
  try {
    const all = JSON.parse(sessionStorage.getItem(CARD_KEY) ?? "{}") as Record<string, ExperienceCard>;
    all[card.code] = card;
    const keys = Object.keys(all);
    if (keys.length > 60) delete all[keys[0]];
    sessionStorage.setItem(CARD_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}
export function rememberedCard(code: string): ExperienceCard | null {
  try {
    return (JSON.parse(sessionStorage.getItem(CARD_KEY) ?? "{}") as Record<string, ExperienceCard>)[code] ?? null;
  } catch {
    return null;
  }
}
