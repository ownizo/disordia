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

const FOOTER =
  "Disordia does not sell insurance. Policies, payment and claims are handled by HelloSafe (ORIAS 21008038).";

function layout(body: string, unsub: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a;max-width:560px">${body}<p style="font-size:12px;color:#666;margin-top:24px">${esc(FOOTER)} <a href="${esc(unsub)}" style="color:#666">Unsubscribe</a></p></div>`;
}

const button = (href: string, label: string) =>
  `<p><a href="${esc(href)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px">${esc(label)}</a></p>`;

const codeBox = () =>
  `<div style="background:#f3f0e8;border-radius:10px;padding:12px 16px;margin:16px 0"><div style="font-size:12px;color:#666">Your promo code</div><div style="font-family:monospace;font-size:22px;font-weight:bold;letter-spacing:1px">${LEAD_CODE}</div><div style="font-size:13px;color:#666">Enter it at checkout on HelloSafe for 5% off HelloSafe's service fee. The insurer's premium is not discounted (insurers don't do discounts, they do exclusions).</div></div>`;

export function firstEmail(back: string, unsub: string) {
  return {
    subject: "Your Disordia comparison (and a 5% code)",
    html: layout(
      `<p>Here's the travel insurance comparison you were staring at. We kept it warm.</p>${button(back, "Back to your comparison")}${codeBox()}`,
      unsub,
    ),
  };
}

export function reminderEmail(back: string, unsub: string) {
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
      body: JSON.stringify({ from, to: [to], reply_to: "hello@disordia.com", subject, html }),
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
