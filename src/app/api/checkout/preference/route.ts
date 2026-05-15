import { preference } from "@/lib/mercadopago";
import { orderService } from "@/services/order.service";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { orderId } = await req.json();

    if (!orderId) {
      return new NextResponse("Order ID is required", { status: 400 });
    }

    const order = await orderService.getOrderById(clerkId, orderId);

    if (!order) {
      return new NextResponse("Order not found", { status: 404 });
    }

    // Mercado Pago Preference
    const result = await preference.create({
      body: {
        items: order.items.map((item) => ({
          id: item.product?.id || item.productId || "unknown",
          title: item.product?.name || "Producto",
          quantity: item.quantity,
          unit_price: Number(item.unitPrice),
          currency_id: "ARS", // Or your currency
        })),
        metadata: {
          clerk_id: clerkId,
          order_id: orderId,
        },
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success`,
          failure: `${process.env.NEXT_PUBLIC_APP_URL}/checkout`,
          pending: `${process.env.NEXT_PUBLIC_APP_URL}/checkout`,
        },
        auto_return: "approved",
        notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
      },
    });

    return NextResponse.json({
      preferenceId: result.id,
    });
  } catch (error) {
    console.error("Error creating preference:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
