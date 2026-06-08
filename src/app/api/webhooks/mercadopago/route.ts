import { client } from "@/lib/mercadopago";
import { Payment } from "mercadopago";
import { orderService } from "@/services/order.service";
import { NextResponse } from "next/server";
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
  const payload = JSON.parse(body);

  const dataIdFromParams =
    searchParams.get("data.id") || searchParams.get("id");
  const dataIdFromBody = payload.data?.id;
  const dataId = dataIdFromParams || dataIdFromBody;
  console.error("dataId from params:", dataIdFromParams);
  console.error("dataId from body:", dataIdFromBody);
  console.error("dataId used:", dataId);
  console.error("webhookSecret length:", webhookSecret?.length);
  console.error(
    "webhookSecret raw bytes:",
    Buffer.from(webhookSecret || "").toString("hex"),
  );
  console.error("body:", body);

  let cleanSignature = signature;
  if (cleanSignature.startsWith("sha256=")) {
    cleanSignature = cleanSignature.slice(7);
  }

  const sigParts = cleanSignature.split(",");
  console.error("sigParts:", sigParts);

  const timestampMatch = sigParts[0]?.match(/ts=([^,]+)/);
  const v1Match = sigParts[1]?.match(/v1=([A-Za-z0-9+/=_-]+)/);
  if (!timestampMatch || !v1Match) {
    return new NextResponse("Invalid signature format", { status: 401 });
  }

  const timestamp = timestampMatch[1];
  const cleanSig = v1Match[1];

  const manifest = `id:${dataId};request-id:${requestId};ts:${timestamp};`;
  console.error("manifest:", manifest);

  const expectedSignature = createHmac("sha256", webhookSecret)
    .update(manifest)
    .digest("hex");

  console.error("cleanSig:", cleanSig, "(len:", cleanSig.length, ")");
  console.error(
    "expected:",
    expectedSignature,
    "(len:",
    expectedSignature.length,
    ")",
  );

  const isValid = timingSafeEqual(
    Buffer.from(cleanSig),
    Buffer.from(expectedSignature),
  );

  if (!isValid) {
    console.error("Mercado Pago webhook signature verification failed");
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const topic = searchParams.get("topic") || searchParams.get("type");
  const id = searchParams.get("id") || payload.data?.id;

  if (topic === "payment" && id) {
    try {
      const payment = new Payment(client);
      const data = await payment.get({ id });

      if (data.status === "approved") {
        const orderId = data.metadata.order_id;
        if (orderId) {
          await orderService.confirmPayment(orderId, id.toString());
        }
      }
    } catch (error) {
      console.error("Error processing Mercado Pago webhook:", error);
      return new NextResponse("Internal Server Error", { status: 500 });
    }
  }

  return new NextResponse(null, { status: 200 });
}
