/** Which block sent the click: "lisbon-food" (city page) or "guide-carnival--boats" (article). The last part is the category. */
const CITY_IDS = ["rio-de-janeiro", "lisbon", "london", "barcelona", "bangkok", "bali"];
export function placement(from?: string) {
  if (!from) return { city: undefined, category: "catalogue" };
  const [origin, pick] = from.split("--");
  const city = CITY_IDS.find((c) => origin.replace(/^es-/, "").startsWith(`${c}-`));
  return { city, category: pick ?? (city ? origin.replace(/^es-/, "").slice(city.length + 1) : origin) };
}
/** Tracking attributes shared by every Viator link: data-city falls back to the destination in the Viator address. */
export function viatorData(from?: string, url?: string | null) {
  const p = placement(from);
  const destination = url?.match(/\/tours\/([^/]+)\//)?.[1]?.toLowerCase();
  return { "data-from": from ?? "catalogue", "data-city": p.city ?? destination ?? "not-stated", "data-category": p.category };
}
