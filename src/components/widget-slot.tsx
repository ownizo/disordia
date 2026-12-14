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

    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.dataset.ref = REF;
    script.dataset.lang = "en";
    script.dataset.residence = "US";
    script.dataset.intent = "forTourism";
    script.dataset.bg = "transparent";
    script.dataset.contact = "off";
    script.dataset.height = "780";
    host.appendChild(script);

    if (!analyticsBound) {
      analyticsBound = true;
      window.addEventListener("message", onHelloSafeMessage);
    }
  }, []);

  return (
    <div className={compact ? "" : "rounded-card border border-line bg-card p-3 shadow-sm md:p-4"}>
      <div ref={hostRef} id="hellosafe-widget" data-embed="hellosafe" style={{ minHeight: 780 }} />
      <p className="mt-2 text-xs text-muted">
        Quotes and checkout are HelloSafe’s, for travellers resident in the US. Disordia does not take payment.
      </p>
    </div>
  );
}
