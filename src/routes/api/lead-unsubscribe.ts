import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL, leadStore, type Lead } from "@/lib/lead/emails";

/** GET ?e=<email>&t=<token>: deletes the quote-reminder record, so no further email is sent. */
export const Route = createFileRoute("/api/lead-unsubscribe")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const email = (url.searchParams.get("e") ?? "").trim().toLowerCase();
        const token = url.searchParams.get("t") ?? "";
        const store = leadStore();
        const lead = email ? ((await store.get(email, { type: "json" })) as Lead | null) : null;
        if (lead && token && lead.token === token) await store.delete(email);
        const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Disordia</title></head><body style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:60px auto;padding:0 20px;line-height:1.6"><h1 style="font-size:22px">Done.</h1><p>Your address is gone. No more emails from us. We'll miss you quietly.</p><p><a href="${SITE_URL}">disordia.com</a></p></body></html>`;
        return new Response(html, {
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
        });
      },
    },
  },
});
