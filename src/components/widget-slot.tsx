import { useEffect, useRef } from "react";
import { currentSessionId, currentVisitId, sendTrack } from "@/components/visit-tracker";

const WIDGET_SRC = "https://atlas.hellosafe.com/widget.js";
const REF = "smypxngd-jkgk4bdc";

type HelloSafeMessage = {
  type?: string;
  name?: string;
  data?: Record<string, unknown>;
};

function onHelloSafeMessage(event: MessageEvent) {
  if (event.origin !== "https://hellosafe.com") return;
  const msg = event.data as HelloSafeMessage | null;
  if (!msg || msg.type !== "hellosafe:embed:event" || !msg.name) return;
  const target = window as Window & { dataLayer?: Record<string, unknown>[] };
  target.dataLayer = target.dataLayer || [];
  target.dataLayer.push({ event: `hellosafe_${msg.name}`, ...(msg.data ?? {}) });

  // Comparator metrics for the Site visits module of the Adler & Rochefort backoffice.
  if (TRACKED_EVENTS.has(msg.name)) {
    sendTrack({
      action: "widget-event",
      event: msg.name,
      visitId: currentVisitId(),
      sessionId: currentSessionId(),
      path: window.location.pathname,
      url: window.location.href,
      tripType: "forTourism",
      data: msg.data ?? {},
    });
  }
}

const TRACKED_EVENTS = new Set(["quote_viewed", "offer_clicked", "sale_confirmed"]);

let analyticsBound = false;

export function WidgetSlot({ compact = false }: { compact?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || host.querySelector("script[data-ref]")) return;
    let cancelled = false;

    const mount = (residence: string | null) => {
      if (cancelled || host.querySelector("script[data-ref]")) return;
      const script = document.createElement("script");
      script.src = WIDGET_SRC;
      script.async = true;
      script.dataset.ref = REF;
      script.dataset.lang = "en";
      // Country of residence from the visitor's location; HelloSafe then shows its currency.
      // Unknown location: no prefill, the traveller picks the country in the wizard.
      if (residence) script.dataset.residence = residence;
      script.dataset.intent = "forTourism";
      script.dataset.bg = "transparent";
      script.dataset.contact = "off";
      script.dataset.height = "780";
      host.appendChild(script);
    };

    const timer = window.setTimeout(() => mount(null), 2500);
    fetch("/api/geo", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { country?: string | null } | null) => {
        window.clearTimeout(timer);
        mount(d?.country && /^[A-Z]{2}$/.test(d.country) ? d.country : null);
      })
      .catch(() => {
        window.clearTimeout(timer);
        mount(null);
      });

    if (!analyticsBound) {
      analyticsBound = true;
      window.addEventListener("message", onHelloSafeMessage);
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className={compact ? "" : "rounded-card border border-line bg-card p-3 shadow-sm md:p-4"}>
      <div ref={hostRef} id="hellosafe-widget" data-embed="hellosafe" style={{ minHeight: 780 }} />
    </div>
  );
}
