// Quote follow-up emails: exactly two, never more.
// 1. Straight after the visitor leaves an email: link back to the comparison + promo code.
// 2. One reminder 24 hours later, unless a purchase was seen or the visitor unsubscribed.
// The code is HelloSafe's partner promo code: 5% off HelloSafe's service fee (the insurer's premium is not discounted).
// No "@/..." imports here: this file is also bundled by netlify/functions/lead-reminders.mts.
import { getStore } from "@netlify/blobs";

export const SITE_URL = "https://disordia.com";
export const LEAD_CODE = "DISORDIA5";
export const LEAD_REMINDER_HOURS = 24;
export const LEAD_RETENTION_DAYS = 30;

/** One record per email address (key = lower-case email). Deleted on unsubscribe and after LEAD_RETENTION_DAYS. */
export interface Lead {
  email: string;
  path: string;
  back: string;
  token: string;
  createdAt: string;
  updatedAt: string;
  /** Set when the 24-hour reminder has been sent: nothing else is ever sent to this record. */
  reminderSentAt?: string;
  /** Set when a purchase was seen in the visitor's browser: the reminder is skipped. */
  boughtAt?: string;
}

export const leadStore = () => getStore({ name: "disordia-leads", consistency: "strong" });

export function newToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const unsubscribeUrl = (email: string, token: string) =>
  `${SITE_URL}/api/lead-unsubscribe?e=${encodeURIComponent(email)}&t=${encodeURIComponent(token)}`;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Language of the follow-up emails: the page where the email was left (/es/... is Spanish). */
export type LeadLang = "en" | "es" | "fr";
export const leadLang = (path: string | undefined): LeadLang => (/^\/fr(\/|$)/.test(path ?? "") ? "fr" : /^\/es(\/|$)/.test(path ?? "") ? "es" : "en");

const FOOTER: Record<LeadLang, string> = {
  en: "Disordia does not sell insurance. Policies, payment and claims are handled by HelloSafe (ORIAS 21008038).",
  es: "Disordia no vende seguros. Las pólizas, el pago y los siniestros los gestiona HelloSafe (ORIAS 21008038).",
  fr: "Disordia ne vend pas d’assurance. Les contrats sont commercialisés par HelloSafe (ORIAS 21008038) ; les sinistres relèvent des conditions et de l’assureur.",
};
const UNSUB: Record<LeadLang, string> = { en: "Unsubscribe", es: "Darse de baja", fr: "Se désinscrire" };

function layout(body: string, unsub: string, lang: LeadLang = "en"): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a;max-width:560px">${body}<p style="font-size:12px;color:#666;margin-top:24px">${esc(FOOTER[lang])} <a href="${esc(unsub)}" style="color:#666">${UNSUB[lang]}</a></p></div>`;
}

const button = (href: string, label: string) =>
  `<p><a href="${esc(href)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px">${esc(label)}</a></p>`;

const CODE_TEXT: Record<LeadLang, { label: string; note: string }> = {
  en: {
    label: "Your promo code",
    note: "Enter it at checkout on HelloSafe for 5% off HelloSafe's service fee. The insurer's premium is not discounted (insurers don't do discounts, they do exclusions).",
  },
  es: {
    label: "Tu código promocional",
    note: "Introdúcelo al pagar en HelloSafe para un 5% de descuento en la tarifa de servicio de HelloSafe. La prima de la aseguradora no tiene descuento (las aseguradoras no hacen descuentos, hacen exclusiones).",
  },
  fr: { label: "Votre code promo", note: "Saisissez-le lors du paiement sur HelloSafe : 5 % de réduction sur les frais de service HelloSafe, pas sur la prime de l’assureur." },
};

const codeBox = (lang: LeadLang = "en") =>
  `<div style="background:#f3f0e8;border-radius:10px;padding:12px 16px;margin:16px 0"><div style="font-size:12px;color:#666">${esc(CODE_TEXT[lang].label)}</div><div style="font-family:monospace;font-size:22px;font-weight:bold;letter-spacing:1px">${LEAD_CODE}</div><div style="font-size:13px;color:#666">${esc(CODE_TEXT[lang].note)}</div></div>`;

export function firstEmail(back: string, unsub: string, lang: LeadLang = "en") {
  if (lang === "fr") return { subject: "Votre comparatif Disordia (et un code de 5 %)", html: layout(`<p>Votre comparatif est toujours là. Nous lui avons même réservé une place.</p>${button(back, "Reprendre mon comparatif")}${codeBox("fr")}`, unsub, "fr") };
  if (lang === "es") {
    return {
      subject: "Tu comparación de Disordia (y un código del 5%)",
      html: layout(
        `<p>Aquí tienes la comparación de seguros de viaje que estabas mirando. Te la guardamos calentita.</p>${button(back, "Volver a mi comparación")}${codeBox("es")}`,
        unsub,
        "es",
      ),
    };
  }
  return {
    subject: "Your Disordia comparison (and a 5% code)",
    html: layout(
      `<p>Here's the travel insurance comparison you were staring at. We kept it warm.</p>${button(back, "Back to your comparison")}${codeBox()}`,
      unsub,
    ),
  };
}

export function reminderEmail(back: string, unsub: string, lang: LeadLang = "en") {
  if (lang === "fr") return { subject: "Le voyage est toujours dans votre tête ?", html: layout(`<p>Votre comparatif et le code ${LEAD_CODE} sont toujours là (5 % sur les frais de service HelloSafe).</p>${button(back, "Reprendre là où j’en étais")}<p>Dernier rappel, promis. Les tarifs peuvent changer : vérifiez le prix avant de payer.</p>`, unsub, "fr") };
  if (lang === "es") {
    return {
      subject: "¿Sigues viajando sin seguro en tu cabeza?",
      html: layout(
        `<p>Tu comparación sigue aquí, y también tu código ${LEAD_CODE} para un 5% de descuento en la tarifa de servicio de HelloSafe.</p>${button(back, "Seguir donde lo dejé")}<p style="font-size:13px;color:#666">Es el único recordatorio que te enviaremos. Los precios pueden cambiar, así que revisa el precio en la página antes de pagar.</p>`,
        unsub,
        "es",
      ),
    };
  }
  return {
    subject: "Still travelling uninsured in your head?",
    html: layout(
      `<p>Your comparison is still here, and so is your code ${LEAD_CODE} for 5% off HelloSafe's service fee.</p>${button(back, "Pick up where you left off")}<p style="font-size:13px;color:#666">This is the only reminder we'll send. Prices can change, so check the price on the page before you pay.</p>`,
      unsub,
    ),
  };
}

/** Sends one email via Resend. Returns false when Resend is not configured or the request fails. */
export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;
  const from = process.env.NOTIFY_FROM?.trim() || "disordia <notificacoes@adlerrochefort.com>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: "info@disordia.com", subject, html }),
    });
    if (!res.ok) console.warn("[lead] Resend replied", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.warn("[lead] email failed:", (err as Error).message);
    return false;
  }
}

/** Internal notice for every email left (same address as the sale notices). */
export async function notifyInternal(lead: Lead, firstSent: boolean): Promise<void> {
  const to = process.env.NOTIFY_TO?.trim() || "insurance@adlerrochefort.com";
  const rows = [
    ["Email", lead.email],
    ["Page", lead.path || "—"],
    ["Email 1 sent", firstSent ? "yes" : "no (address already on file)"],
    ["Link", lead.back],
  ];
  const html = `<table>${rows.map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>`;
  await sendEmail(to, "Disordia · quote not finished", html);
}

