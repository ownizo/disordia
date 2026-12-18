import { useEffect, useRef, useState, type FormEvent } from "react";
import { visitorCountry } from "@/lib/geo-client";
import { currentSessionId, currentVisitId, sendTrack } from "@/components/visit-tracker";
import type { Intent } from "@/lib/intents";
import type { Lang } from "@/lib/i18n";

// Trip type of the widget on this page, for the backoffice metrics.
let activeIntent: Intent = "forTourism";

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

  // Quote email box (LeadBox below): shown after a quote, hidden after a purchase.
  window.dispatchEvent(new CustomEvent("disordia:widget", { detail: msg.name }));
  if (msg.name === "sale_confirmed") {
    try {
      sessionStorage.setItem("dz-lead-bought", "1");
      // An email was left earlier in this session: tell the server, so the 24-hour reminder is skipped.
      const leadEmail = sessionStorage.getItem("dz-lead-email");
      if (leadEmail) {
        void fetch("/api/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: leadEmail, bought: true }),
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      /* storage unavailable */
    }
  }

  // Comparator metrics for the Site visits module of the Adler & Rochefort backoffice.
  if (TRACKED_EVENTS.has(msg.name)) {
    sendTrack({
      action: "widget-event",
      event: msg.name,
      visitId: currentVisitId(),
      sessionId: currentSessionId(),
      path: window.location.pathname,
      url: window.location.href,
      tripType: activeIntent,
      data: msg.data ?? {},
    });
  }
}

const TRACKED_EVENTS = new Set(["quote_viewed", "offer_clicked", "sale_confirmed"]);

let analyticsBound = false;

/**
 * intent: trip type the comparison opens on (working holiday, digital nomad...).
 * campaign: where the visitor came from (page or guide), sent to HelloSafe as utm_campaign.
 */
export function WidgetSlot({
  compact = false,
  intent = "forTourism",
  campaign = "site",
  lang = "en",
}: {
  compact?: boolean;
  intent?: Intent;
  campaign?: string;
  /** Widget language (HelloSafe supports "es"). Country of residence still comes from the visitor's location. */
  lang?: Lang;
}) {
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
      script.dataset.lang = lang;
      // Country of residence from the visitor's location; HelloSafe then shows its currency.
      // Unknown location: no prefill, the traveller picks the country in the wizard.
      if (residence) script.dataset.residence = residence;
      script.dataset.intent = intent;
      script.dataset.campaign = `disordia-${campaign}`.slice(0, 80);
      activeIntent = intent;
      script.dataset.bg = "transparent";
      script.dataset.contact = "off";
      script.dataset.height = "780";
      host.appendChild(script);
    };

    const timer = window.setTimeout(() => mount(null), 2500);
    void visitorCountry().then((country) => {
      window.clearTimeout(timer);
      mount(country);
    });

    if (!analyticsBound) {
      analyticsBound = true;
      window.addEventListener("message", onHelloSafeMessage);
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [intent, campaign, lang]);

  return (
    <>
      <div className={compact ? "" : "rounded-card border border-line bg-card p-3 shadow-sm md:p-4"}>
        <div ref={hostRef} id="hellosafe-widget" data-embed="hellosafe" style={{ minHeight: 780 }} />
      </div>
      <LeadBox lang={lang} />
    </>
  );
}

const storageGet = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};
const storageSet = (key: string, value: string) => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
};

/**
 * After a quote, and only if the visitor has not paid: one email field. Sends the comparison link and the
 * DISORDIA5 code (5% off HelloSafe's service fee) straight away, and one reminder 24 hours later. Nothing else.
 */
const LEAD_TEXT = {
  en: {
    title: "Not ready to commit? Have 5% off for the trust issues",
    body: "Leave your email and we\u2019ll send you this comparison and a code for 5% off HelloSafe\u2019s service fee. One reminder tomorrow, then silence. No calls, no newsletter.",
    done: "Sent. Check your inbox for the link and your code.",
    label: "Email address",
    placeholder: "name@email.com",
    button: "Email me my 5% code",
    error: "Enter a valid email address.",
    privacy: "We use your address only to send this comparison and one reminder, then delete it after 30 days.",
    privacyLink: "Privacy policy",
  },
  es: {
    title: "¿Aún no te decides? Toma un 5% de descuento para tus problemas de confianza",
    body: "Déjanos tu email y te enviamos esta comparación y un código del 5% de descuento en la tarifa de servicio de HelloSafe. Un recordatorio mañana y luego silencio. Sin llamadas ni newsletter.",
    done: "Enviado. Revisa tu bandeja de entrada: ahí tienes el enlace y tu código.",
    label: "Correo electrónico",
    placeholder: "nombre@email.com",
    button: "Envíame mi código del 5%",
    error: "Escribe un email válido.",
    privacy: "Usamos tu dirección solo para enviarte esta comparación y un recordatorio, y la borramos a los 30 días.",
    privacyLink: "Política de privacidad",
  },
  fr: {
    title: "Pas encore décidé ? Voici 5 % pour vos problèmes de confiance",
    body: "Laissez votre adresse : on vous envoie le lien et un code de réduction de 5 % sur les frais de service HelloSafe. Un rappel demain, puis silence radio. Aucun appel ni newsletter.",
    done: "Envoyé. Votre boîte mail contient le lien et le code.",
    label: "Adresse e-mail", placeholder: "nom@email.com", button: "Envoyez-moi le code",
    error: "Vérifiez votre adresse e-mail et réessayez.",
    privacy: "Votre adresse sert à envoyer ce lien et un rappel. Elle est supprimée après 30 jours.",
    privacyLink: "Politique de confidentialité",
  },
} as const;

function LeadBox({ lang = "en" }: { lang?: Lang }) {
  const t = LEAD_TEXT[lang];
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const onWidget = (event: Event) => {
      const name = (event as CustomEvent<string>).detail;
      if (name === "sale_confirmed") return setVisible(false);
      if (name !== "quote_viewed" && name !== "offer_clicked") return;
      if (storageGet("dz-lead-bought") || storageGet("dz-lead-sent")) return;
      setVisible(true);
    };
    window.addEventListener("disordia:widget", onWidget);
    return () => window.removeEventListener("disordia:widget", onWidget);
  }, []);

  if (!visible) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setState("error");
    setState("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, path: window.location.pathname, search: window.location.search }),
      });
      if (!res.ok) throw new Error("lead");
      storageSet("dz-lead-sent", "1");
      storageSet("dz-lead-email", value.toLowerCase());
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-card border border-line bg-card p-5">
      <p className="font-display text-xl">{t.title}</p>
      <p className="mt-1 text-sm leading-relaxed opacity-80">{t.body}</p>
      {state === "done" ? (
        <p className="mt-4 text-sm font-semibold">{t.done}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="lead-email">
            {t.label}
          </label>
          <input
            id="lead-email"
            type="email"
            required
            autoComplete="email"
            maxLength={120}
            placeholder={t.placeholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (state === "error") setState("idle");
            }}
            className="min-w-0 flex-1 rounded-full border border-line bg-transparent px-5 py-3 text-sm outline-none"
          />
          <button type="submit" disabled={state === "sending"} className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper">
            {t.button}
          </button>
        </div>
      )}
      {state === "error" ? <p className="mt-3 text-sm font-semibold">{t.error}</p> : null}
      <p className="mt-3 text-xs leading-relaxed opacity-60">
        {t.privacy}{" "}
        <a href={lang === "fr" ? "/fr/confidentialite" : "/privacy"} className="underline">
          {t.privacyLink}
        </a>
      </p>
    </form>
  );
}

