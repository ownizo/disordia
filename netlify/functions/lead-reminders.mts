import {
  LEAD_REMINDER_HOURS,
  LEAD_RETENTION_DAYS,
  leadLang,
  leadStore,
  reminderEmail,
  sendEmail,
  unsubscribeUrl,
  type Lead,
} from "../../src/lib/lead/emails";

// Sends the single reminder (email 2) 24 hours after an email was left, unless a purchase was seen, and deletes
// quote-reminder records older than the retention period. Each record gets at most one reminder. Runs hourly.
export default async () => {
  const store = leadStore();
  const now = Date.now();
  let sent = 0;
  let deleted = 0;
  const { blobs } = await store.list();
  for (const { key } of blobs) {
    const lead = (await store.get(key, { type: "json" })) as Lead | null;
    if (!lead) continue;
    const created = Date.parse(lead.createdAt);
    if (!Number.isFinite(created) || now - created > LEAD_RETENTION_DAYS * 86_400_000) {
      await store.delete(key);
      deleted++;
      continue;
    }
    if (lead.reminderSentAt || lead.boughtAt || !lead.token) continue;
    if (now - created < LEAD_REMINDER_HOURS * 3_600_000) continue;
    // Mark first, so a retry or an overlapping run can never send a second reminder.
    await store.setJSON(key, { ...lead, reminderSentAt: new Date().toISOString() });
    const { subject, html } = reminderEmail(lead.back, unsubscribeUrl(lead.email, lead.token), leadLang(lead.path));
    if (await sendEmail(lead.email, subject, html)) sent++;
  }
  console.log(`[lead-reminders] reminders sent ${sent}, records deleted ${deleted}, checked ${blobs.length}`);
};

export const config = { schedule: "@hourly" };
