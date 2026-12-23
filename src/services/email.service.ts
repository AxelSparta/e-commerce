import { SITE_URL } from "@/lib/site-url";
import { formatPrice } from "@/lib/utils";

export interface OrderEmail {
  orderId: string;
  to: string;
  name: string | null;
  total: number;
  items: { name: string; quantity: number; unitPrice: number }[];
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderOrderEmail({ orderId, name, total, items }: OrderEmail) {
  const rows = items
    .map(
      (item) =>
        `<tr><td style="padding:6px 0">${item.quantity} × ${escapeHtml(item.name)}</td>` +
        `<td style="padding:6px 0;text-align:right">${formatPrice(item.unitPrice * item.quantity)}</td></tr>`,
    )
    .join("");
  return (
    `<div style="font-family:sans-serif;max-width:560px;margin:auto">` +
    `<h1 style="font-size:22px">¡Gracias por tu compra${name ? `, ${escapeHtml(name)}` : ""}!</h1>` +
    `<p>Recibimos el pago de tu pedido <strong>#${orderId.slice(0, 8).toUpperCase()}</strong>.</p>` +
    `<table style="width:100%;border-collapse:collapse">${rows}` +
    `<tr><td style="padding:12px 0;border-top:1px solid #ddd"><strong>Total</strong></td>` +
    `<td style="padding:12px 0;border-top:1px solid #ddd;text-align:right"><strong>${formatPrice(total)}</strong></td></tr></table>` +
    `<p><a href="${SITE_URL}/profile/orders">Ver mis pedidos</a></p></div>`
  );
}

export const emailService = {
  /**
   * Manda la confirmación con la API de Resend. Nunca lanza: el pago ya está
   * registrado, y un error acá haría que Mercado Pago reintente el webhook.
   */
  async sendOrderConfirmation(email: OrderEmail) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!apiKey || !from) {
      console.info(
        `Email de la orden ${email.orderId} no enviado: faltan RESEND_API_KEY o EMAIL_FROM`,
      );
      return false;
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `order-paid-${email.orderId}`,
        },
        body: JSON.stringify({
          from,
          to: email.to,
          subject: `Confirmamos tu pedido #${email.orderId.slice(0, 8).toUpperCase()}`,
          html: renderOrderEmail(email),
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        throw new Error(
          `Resend respondió ${response.status}: ${await response.text()}`,
        );
      }
      return true;
    } catch (error) {
      console.error(`Error al enviar el email de ${email.orderId}:`, error);
      return false;
    }
  },
};
