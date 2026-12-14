import { useEffect, useState } from "react";

// One /api/geo request per page load, shared by the widget and the price lines.
let pending: Promise<string | null> | null = null;

export function visitorCountry(): Promise<string | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  pending ??= fetch("/api/geo", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { country?: string | null } | null) => (d?.country && /^[A-Z]{2}$/.test(d.country) ? d.country : null))
    .catch(() => null);
  return pending;
}

export function useVisitorCountry(): string | null {
  const [country, setCountry] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void visitorCountry().then((c) => live && setCountry(c));
    return () => {
      live = false;
    };
  }, []);
  return country;
}
