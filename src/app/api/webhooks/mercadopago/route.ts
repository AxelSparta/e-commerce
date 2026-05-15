import { client } from "@/lib/mercadopago";
import { Payment } from "mercadopago";
import { orderService } from "@/services/order.service";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const topic = searchParams.get("topic") || searchParams.get("type");
  const id = searchParams.get("id") || (await req.json()).data?.id;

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
