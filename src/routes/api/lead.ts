import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL, firstEmail, leadLang, leadStore, newToken, notifyInternal, sendEmail, unsubscribeUrl, type Lead } from "@/lib/lead/emails";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const json = (b: unknown, status = 200) =>
  Response.json(b, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/**
 * Email left after a quote, by someone who has not paid.
 * POST { email, path, search }  → stores it and sends email 1 (comparison link + DISORDIA5).
 *   Email 2, a single reminder 24 hours later, is sent by netlify/functions/lead-reminders.mts. Nothing else, ever.
 * POST { email, bought: true }   → a purchase was seen in the same browser: the reminder is skipped.
 */
export const Route = createFileRoute("/api/lead")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { email?: unknown; bought?: unknown; path?: unknown; search?: unknown } = {};
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return json({ ok: false }, 400);
        }
        const email = String(body.email ?? "").trim().toLowerCase();
        if (!EMAIL.test(email) || email.length > 120) return json({ ok: false, error: "email" }, 400);
        const store = leadStore();
        const previous = (await store.get(email, { type: "json" })) as Lead | null;
        const now = new Date().toISOString();

        if (body.bought === true) {
          if (previous) await store.setJSON(email, { ...previous, boughtAt: now, updatedAt: now });
          return json({ ok: true });
        }

        const rawPath = String(body.path ?? "/").slice(0, 200);
        const path = rawPath.startsWith("/") ? rawPath : "/";
        const search = String(body.search ?? "").slice(0, 300);
        const back = `${SITE_URL}${path}${search.startsWith("?") ? search : ""}`;
        // The same address left again keeps its history, so it never gets a second reminder.
        const lead: Lead = {
          email,
          path,
          back,
          token: previous?.token ?? newToken(),
          createdAt: previous?.createdAt ?? now,
          updatedAt: now,
          ...(previous?.reminderSentAt ? { reminderSentAt: previous.reminderSentAt } : {}),
          ...(previous?.boughtAt ? { boughtAt: previous.boughtAt } : {}),
        };
        await store.setJSON(email, lead);
        if (!previous) {
          const { subject, html } = firstEmail(back, unsubscribeUrl(email, lead.token), leadLang(path));
          await sendEmail(email, subject, html);
        }
        await notifyInternal(lead, !previous);
        return json({ ok: true });
      },
    },
  },
});
