import { client } from "@/lib/mercadopago";
import { Payment } from "mercadopago";
import { orderService } from "@/services/order.service";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { createHmac, timingSafeEqual } from "node:crypto";

export async function POST(req: Request) {
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error(
      "Please add MERCADOPAGO_WEBHOOK_SECRET from .env to validate webhook requests",
    );
  }

  const signature = req.headers.get("x-signature");
  const requestId = req.headers.get("x-request-id");

  if (!signature || !requestId) {
    return new NextResponse("Missing webhook headers", { status: 400 });
  }

  const body = await req.text();
  const { searchParams } = new URL(req.url);
  let payload: { type?: string; data?: { id?: string } };
  try {
    payload = JSON.parse(body);
  } catch {
    return new NextResponse("Invalid JSON body", { status: 400 });
  }

  const dataIdFromParams =
    searchParams.get("data.id") || searchParams.get("id");
  const dataIdFromBody = payload.data?.id;
  const dataId = dataIdFromParams || dataIdFromBody;

  if (!dataId) {
    return new NextResponse("Missing data.id", { status: 400 });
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
    return new NextResponse("Invalid signature format", { status: 401 });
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
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const topic = searchParams.get("topic") || payload.type;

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
      console.error("Error processing Mercado Pago webhook:", error);
      return new NextResponse("Internal Server Error", { status: 500 });
    }
  }

  return new NextResponse(null, { status: 200 });
}
