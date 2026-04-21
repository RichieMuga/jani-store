import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { Messages } from "@/lib/backend/messages";

export async function POST(
  req: NextRequest,
  { params }: { params: { orderId: string } },
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  const { orderId } = params;
  const { checkoutRequestId } = await req.json();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderItems: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Only the order owner can confirm payment
  if (order.userId !== session.user.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  // Idempotency guard - don't process twice
  if (order.orderStatus !== "PENDING") {
    return NextResponse.json(
      { message: "Order already confirmed", alreadyProcessed: true },
      { status: 200 },
    );
  }

  await prisma.$transaction(async (tx) => {
    // 1. Update order status
    await tx.order.update({
      where: { id: orderId },
      data: { orderStatus: "PROCESSING" },
    });

    // 2. Decrement stock
    for (const item of order.orderItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stockQuantity: { decrement: item.quantity } },
      });
    }

    // 3. Link payment record
    if (checkoutRequestId) {
      await tx.payment.updateMany({
        where: {
          gatewayReference: checkoutRequestId,
          userId: session.user.id,
        },
        data: { orderId },
      });
    }

    // 4. Clear cart
    const cart = await tx.cart.findFirst({
      where: { userId: session.user.id },
    });
    if (cart) {
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
  });

  // Send confirmation message outside transaction
  await Messages.orderConfirmed(
    session.user.id,
    orderId,
    `#${orderId.slice(-8).toUpperCase()}`,
  );

  return NextResponse.json({ message: "Order confirmed successfully" });
}
