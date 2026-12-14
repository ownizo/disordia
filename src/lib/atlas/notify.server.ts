type SaleNotice = {
  id?: string;
  type?: string;
  livemode?: boolean;
  data?: {
    orderId?: string;
    status?: string;
    premium?: { amount?: number; currency?: string };
    commission?: { amount?: number; currency?: string };
    clickRef?: string | null;
    ref?: string | null;
  };
};

function money(value: { amount?: number; currency?: string } | undefined): string {
  if (!value || value.amount === undefined) return "—";
  return `${value.amount} ${value.currency ?? ""}`.trim();
}

export async function notifySale(event: SaleNotice): Promise<{ sent: boolean }> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    console.log("hellosafe sale received, resend not configured", event.type, event.id);
    return { sent: false };
  }
  const from = process.env.NOTIFY_FROM?.trim() || "disordia <notificacoes@adlerrochefort.com>";
  const to = process.env.NOTIFY_TO?.trim() || "insurance@adlerrochefort.com";
  const sale = event.data ?? {};
  const kind = event.type === "sale.cancelled" ? "Venda cancelada" : "Venda confirmada";
  const subject = `${kind} · ${sale.orderId ?? event.id ?? "Disordia"}`;
  const text = [
    kind,
    `Modo: ${event.livemode ? "produção" : "teste"}`,
    `Encomenda: ${sale.orderId ?? "—"}`,
    `Estado: ${sale.status ?? "—"}`,
    `Prémio: ${money(sale.premium)}`,
    `Comissão: ${money(sale.commission)}`,
    `Ref: ${sale.ref ?? "—"}`,
    `Click: ${sale.clickRef ?? "—"}`,
    `Evento: ${event.id ?? "—"}`,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  if (!response.ok) {
    console.log("resend sale email failed", response.status);
    return { sent: false };
  }
  return { sent: true };
}
