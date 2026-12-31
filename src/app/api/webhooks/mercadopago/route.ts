import { client } from "@/lib/mercadopago";
import { Payment } from "mercadopago";
import { orderService } from "@/services/order.service";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Responde un rechazo y lo registra: sin el log, un aviso real de MP que no
 * pasa la validación es indistinguible de uno que nunca llegó.
 */
function reject(status: number, reason: string, query: string) {
  console.error(
    `Webhook de MP rechazado (${status}): ${reason}. Query: ${query}`,
  );
  return new NextResponse(reason, { status });
}

export async function POST(req: Request) {
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error(
      "Please add MERCADOPAGO_WEBHOOK_SECRET from .env to validate webhook requests",
    );
  }

  const { search, searchParams } = new URL(req.url);
  const query = search || "(vacía)";
  const signature = req.headers.get("x-signature");
  const requestId = req.headers.get("x-request-id");

  console.info(
    `Webhook de MP recibido. Query: ${query}. x-signature: ${signature ? "sí" : "no"}, x-request-id: ${requestId ?? "no"}`,
  );

  // Por cada evento, MP manda también un duplicado en el formato IPN viejo
  // (?topic=...&id=...), cuya firma no sigue el esquema de data.id. Se procesa
  // sólo el formato webhook (?data.id=...&type=...); el IPN se ignora con 200
  // para que MP no lo reintente. No se procesa nada, así que es seguro.
  if (searchParams.has("topic")) {
    console.info(`Webhook de MP: notificación IPN ignorada. Query: ${query}`);
    return new NextResponse(null, { status: 200 });
  }

  if (!signature || !requestId) {
    return reject(400, "Missing webhook headers", query);
  }

  const body = await req.text();
  let payload: { type?: string; data?: { id?: string } };
  try {
    payload = JSON.parse(body);
  } catch {
    return reject(400, "Invalid JSON body", query);
  }

  const dataId = searchParams.get("data.id") || payload.data?.id;

  if (!dataId) {
    return reject(400, "Missing data.id", query);
  }

  const parts = signature.split(",");
  let ts: string | undefined;
  let hash: string | undefined;

  parts.forEach((part) => {
    const [key, value] = part.split("=");
    if (key && value) {
      const trimmedKey = key.trim();
      const trimmedValue = value.trim();
      if (trimmedKey === "ts") {
        ts = trimmedValue;
      } else if (trimmedKey === "v1") {
        hash = trimmedValue;
      }
    }
  });

  if (!ts || !hash) {
    return reject(401, "Invalid signature format", query);
  }

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;

  const expectedSignature = createHmac("sha256", webhookSecret)
    .update(manifest)
    .digest("hex");

  // timingSafeEqual lanza si los buffers difieren en largo: comparar antes.
  const receivedBuffer = Buffer.from(hash);
  const expectedBuffer = Buffer.from(expectedSignature);
  const isValid =
    receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer);

  if (!isValid) {
    return reject(401, "Invalid signature", query);
  }

  const topic = searchParams.get("type") || payload.type;

  if (topic === "payment" && dataId) {
    try {
      const payment = new Payment(client);
      const data = await payment.get({ id: Number(dataId) });

      const orderId = data.metadata?.order_id;
      const paymentId = String(data.id ?? dataId);

      if (!orderId) {
        console.info(`Pago ${paymentId} sin order_id en metadata, ignorado`);
        return new NextResponse(null, { status: 200 });
      }

      switch (data.status) {
        case "approved": {
          const result = await orderService.confirmPayment(orderId, {
            paymentId,
            amount: data.transaction_amount ?? 0,
            currency: data.currency_id ?? "",
          });
          // El pago descontó stock: que el catálogo no muestre el anterior.
          if (result === "confirmed") {
            revalidateTag(CACHE_TAGS.PRODUCTS, { expire: 0 });
          }
          // Con una devolución parcial, MP deja el pago en "approved".
          const refunded = data.transaction_amount_refunded ?? 0;
          if (refunded > 0) {
            await orderService.registerPartialRefund(
              orderId,
              paymentId,
              refunded,
            );
          }
          break;
        }
        case "refunded":
        case "charged_back": {
          const cancelled = await orderService.cancelRefundedPayment(
            orderId,
            paymentId,
          );
          if (cancelled) revalidateTag(CACHE_TAGS.PRODUCTS, { expire: 0 });
          break;
        }
        default:
          // rejected/cancelled/pending/in_process: la orden queda PENDING
          // porque el comprador puede reintentar el pago con la misma preferencia.
          console.info(
            `Pago ${paymentId} de la orden ${orderId} en estado ${data.status}`,
          );
      }
    } catch (error) {
      // El SDK lanza el cuerpo de la respuesta de MP. Un pago inexistente (por
      // ejemplo el id 123456 de "Simular notificación") no se arregla
      // reintentando: se registra y se responde 200 para que MP no insista.
      if (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        error.status === 404
      ) {
        console.error(`Webhook de MP: el pago ${dataId} no existe, ignorado`);
        return new NextResponse(null, { status: 200 });
      }
      console.error("Error processing Mercado Pago webhook:", error);
      return new NextResponse("Internal Server Error", { status: 500 });
    }
  }

  return new NextResponse(null, { status: 200 });
}
