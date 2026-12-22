import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

// Cookieless visit counter for the Site visits module of the Adler & Rochefort
// backoffice (ownizo/adlerpro, /api/site-track). One row per page view; the
// server keeps no IP and no user-agent string, only the country and device type.
// Only the production host counts: previews and localhost are ignored here and on
// the server.
export const TRACK_URL = "https://admin.adlerrochefort.com/api/site-track";
const PROD_HOSTS = new Set(["disordia.com", "www.disordia.com"]);

const isProd = () => typeof window !== "undefined" && PROD_HOSTS.has(window.location.hostname);

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function sessionId(): string | null {
  try {
    let id = sessionStorage.getItem("dsd_sid");
    if (!id) {
      id = newId();
      sessionStorage.setItem("dsd_sid", id);
    }
    return id;
  } catch {
    return null;
  }
}

export function sendTrack(payload: Record<string, unknown>) {
  if (!isProd()) return;
  const body = JSON.stringify(payload);
  try {
    // text/plain keeps sendBeacon a "simple" request (no CORS preflight).
    if (navigator.sendBeacon?.(TRACK_URL, new Blob([body], { type: "text/plain" }))) return;
  } catch {
    // fall through to fetch
  }
  fetch(TRACK_URL, { method: "POST", body, keepalive: true, mode: "cors", headers: { "Content-Type": "text/plain" } }).catch(() => {});
}

let current: { visitId: string; start: number } | null = null;

export function currentVisitId() {
  return current?.visitId ?? null;
}

export function currentSessionId() {
  return isProd() ? sessionId() : null;
}

function endVisit() {
  if (!current) return;
  sendTrack({
    action: "visit-end",
    visitId: current.visitId,
    url: window.location.href,
    durationSeconds: Math.round((Date.now() - current.start) / 1000),
  });
  current = null;
}

let lastReferrer: string | null = null;

function startVisit(path: string) {
  endVisit();
  const visitId = newId();
  current = { visitId, start: Date.now() };
  // First page: the real referrer. Later SPA pages: the previous page on this site.
  const referrer = lastReferrer ?? document.referrer;
  lastReferrer = window.location.href;
  sendTrack({
    action: "visit-start",
    visitId,
    sessionId: sessionId(),
    path,
    url: window.location.href,
    referrer,
  });
}

/** City (from the Viator product link: /tours/<City>/...), page of origin and product code of a click through to Viator. */
export function viatorClickEvent(el: Pick<Element, "getAttribute">) {
  if (el.getAttribute("data-event") !== "click_viator_link") return null;
  const m = (el.getAttribute("href") ?? "").match(/viator\.com\/(?:[a-z-]+\/)?tours\/([^/]+)\/[^/]+\/d\d+-([A-Za-z0-9_]+)/i);
  return { destination: m ? decodeURIComponent(m[1]).replace(/-/g, " ") : "Not stated", origin: el.getAttribute("data-from") || "catalogue", product: m?.[2] ?? "" };
}

export function VisitTracker() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!isProd()) return;
    startVisit(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isProd()) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") endVisit();
    };
    const onPageHide = () => endVisit();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const origin = event.target instanceof Element ? event.target : null;
      const partner = origin?.closest("[data-event]");
      if (partner) {
        // click_viator_link and click_viator_widget carry data-city and data-category; click_hellosafe carries data-source.
        const attr = (name: string) => partner.getAttribute(name) ?? undefined;
        const layer = window as Window & { dataLayer?: Record<string, unknown>[] };
        layer.dataLayer = layer.dataLayer || [];
        layer.dataLayer.push({ event: attr("data-event"), city: attr("data-city"), category: attr("data-category"), source: attr("data-source"), from: attr("data-from"), path: window.location.pathname });
        const event = viatorClickEvent(partner);
        // Backoffice, Site visits: Viator clicks by city.
        if (event) sendTrack({ action: "widget-event", event: "experience_clicked", visitId: currentVisitId(), sessionId: currentSessionId(), path: window.location.pathname, url: window.location.href, data: event });
      }
      const element = origin?.closest("[data-cta]");
      const cta = element?.getAttribute("data-cta");
      if (!cta) return;
      const target = window as Window & { dataLayer?: Record<string, unknown>[] };
      target.dataLayer = target.dataLayer || [];
      target.dataLayer.push({ event: "disordia_cta_click", cta, path: window.location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
