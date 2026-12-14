import { createHmac, timingSafeEqual } from "node:crypto";

function verify(timestamp, raw, header) {
  const secret = process.env.ATLAS_WEBHOOK_SECRET || "";
  if (!secret || !header || !timestamp) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest("hex");
  return header
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.startsWith("v1="))
    .some((part) => {
      const hex = part.slice(3);
      if (hex.length !== expected.length) return false;
      return timingSafeEqual(Buffer.from(hex), Buffer.from(expected));
    });
}

function money(value) {
  if (!value || value.amount === undefined) return "—";
  return `${value.amount} ${value.currency || ""}`.trim();
}

async function notify(event) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const from = process.env.NOTIFY_FROM || "disordia <notificacoes@adlerrochefort.com>";
  const to = process.env.NOTIFY_TO || "insurance@adlerrochefort.com";
  const sale = event.data || {};
  const kind = event.type === "sale.cancelled" ? "Venda cancelada" : "Venda confirmada";
  const text = [
    kind,
    `Modo: ${event.livemode ? "produção" : "teste"}`,
    `Encomenda: ${sale.orderId || "—"}`,
    `Estado: ${sale.status || "—"}`,
    `Prémio: ${money(sale.premium)}`,
    `Comissão: ${money(sale.commission)}`,
    `Ref: ${sale.ref || "—"}`,
    `Click: ${sale.clickRef || "—"}`,
    `Evento: ${event.id || "—"}`,
  ].join("\n");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `${kind} · ${sale.orderId || event.id || "Disordia"}`,
      text,
    }),
  });
  if (!response.ok) console.log("resend failed", response.status);
}

export default async (request) => {
  if (request.method === "GET") {
    return Response.json({ ok: true });
  }
  if (request.method !== "POST") {
    return new Response("method", { status: 405 });
  }
  const raw = await request.text();
  const timestamp = request.headers.get("x-atlas-timestamp") || "";
  const signature = request.headers.get("x-atlas-signature");
  if (!verify(timestamp, raw, signature)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (event.type === "sale.confirmed" || event.type === "sale.cancelled") {
    try {
      await notify(event);
    } catch (error) {
      console.log("notify failed", error instanceof Error ? error.message : "error");
    }
  }
  return Response.json({ ok: true });
};

export const config = { path: "/api/hellosafe/webhook" };
