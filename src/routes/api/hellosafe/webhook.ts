import { createFileRoute } from "@tanstack/react-router";
import { verifyWebhook } from "@/lib/atlas/client.server";
import { notifySale } from "@/lib/atlas/notify.server";

const seen = new Set<string>();

export const Route = createFileRoute("/api/hellosafe/webhook")({
  server: {
    handlers: {
      GET: async () => Response.json({ ok: true }),
      POST: async ({ request }) => {
        const raw = await request.text();
        const timestamp = request.headers.get("x-atlas-timestamp") ?? "";
        const signature = request.headers.get("x-atlas-signature");
        if (!verifyWebhook(timestamp, raw, signature)) {
          return Response.json({ ok: false }, { status: 401 });
        }
        let event: { id?: string; type?: string; livemode?: boolean; data?: Record<string, unknown> } = {};
        try {
          event = JSON.parse(raw) as typeof event;
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        if (event.id && seen.has(event.id)) return Response.json({ ok: true, duplicate: true });
        if (event.id) seen.add(event.id);
        if (event.type === "sale.confirmed" || event.type === "sale.cancelled") {
          await notifySale(event);
        }
        return Response.json({ ok: true });
      },
    },
  },
});
