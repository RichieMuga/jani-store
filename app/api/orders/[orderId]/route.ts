import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { OrderStatus, UserRole } from "@prisma/client";
import { Messages } from "@/lib/backend/messages";

// Validation schema
const updateOrderSchema = z.object({
  orderStatus: z.enum(OrderStatus).optional(),
  shippingAddressId: z.string().optional().nullable(),
});

// GET /api/orders/[orderId] - Get single order
export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string } },
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { orderId } = params;
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            firstName: true,
            lastName: true,
          },
        },
        shippingAddress: true,
        promo: true,
        orderItems: {
          include: {
            product: {
              include: {
                images: {
                  where: { isCover: true },
                  take: 1,
                },
                store: {
                  select: {
                    id: true,
                    storeName: true,
                    userId: true,
                  },
                },
              },
            },
          },
        },
        payments: true,
        shipment: {
          include: {
            trackingEvents: {
              orderBy: { timestamp: "desc" },
              take: 10,
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Authorization check
    if (session.user.role === UserRole.USER) {
      if (order.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Unauthorized to view this order" },
          { status: 403 },
        );
      }
    } else if (session.user.role === UserRole.SELLER) {
      // Check if seller owns any product in the order
      const sellerStores = await prisma.store.findMany({
        where: { userId: session.user.id },
        select: { id: true },
      });
      const sellerStoreIds = sellerStores.map((s) => s.id);
      const hasAccess = order.orderItems.some((item) =>
        sellerStoreIds.includes(item.product.storeId),
      );
      if (!hasAccess) {
        return NextResponse.json(
          { error: "Unauthorized to view this order" },
          { status: 403 },
        );
      }
    }

    return NextResponse.json({ data: order });
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 },
    );
  }
}

// PATCH /api/orders/[orderId] - Update order
export async function PATCH(
  req: NextRequest,
  { params }: { params: { orderId: string } },
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { orderId } = params;
    const body = await req.json();
    const validated = updateOrderSchema.parse(body);

    // Fetch order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: {
            product: {
              include: {
                store: true,
              },
            },
          },
        },
        shipment: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Authorization check
    if (session.user.role === UserRole.USER) {
      return NextResponse.json(
        { error: "Users cannot update orders" },
        { status: 403 },
      );
    } else if (session.user.role === UserRole.SELLER) {
      // Check if seller owns any product in the order
      const sellerStores = await prisma.store.findMany({
        where: { userId: session.user.id },
        select: { id: true },
      });
      const sellerStoreIds = sellerStores.map((s) => s.id);
      const hasAccess = order.orderItems.some((item) =>
        sellerStoreIds.includes(item.product.storeId),
      );
      if (!hasAccess) {
        return NextResponse.json(
          { error: "Unauthorized to update this order" },
          { status: 403 },
        );
      }
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: validated,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        shippingAddress: true,
        orderItems: {
          include: {
            product: {
              include: {
                images: {
                  where: { isCover: true },
                  take: 1,
                },
              },
            },
          },
        },
        shipment: {
          include: {
            trackingEvents: {
              orderBy: { timestamp: "desc" },
              take: 5,
            },
          },
        },
      },
    });

    if (validated.orderStatus) {
      switch (validated.orderStatus) {
        case "PROCESSING":
          await Messages.orderProcessing(order.userId, orderId);
          break;
        case "DELIVERED":
          await Messages.orderDelivered(
            order.userId,
            orderId,
            order.shipment?.id ?? "",
          );
          break;
        case "CANCELLED":
          await Messages.orderCancelled(order.userId, orderId);
          break;
      }
    }

    return NextResponse.json({
      message: "Order updated successfully",
      data: updatedOrder,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 },
      );
    }
    console.error("Error updating order:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 },
    );
  }
}

// DELETE /api/orders/[orderId] - Cancel order
export async function DELETE(
  req: NextRequest,
  { params }: { params: { orderId: string } },
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { orderId } = params;

    // Fetch order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: true,
        payments: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Authorization check
    if (session.user.role === UserRole.USER) {
      if (order.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Unauthorized to cancel this order" },
          { status: 403 },
        );
      }
    } else if (session.user.role === UserRole.SELLER) {
      return NextResponse.json(
        { error: "Sellers cannot cancel orders" },
        { status: 403 },
      );
    }

    // Check if order can be cancelled
    const nonCancellableStatuses: OrderStatus[] = [
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
    ];
    if (nonCancellableStatuses.includes(order.orderStatus)) {
      return NextResponse.json(
        { error: "Cannot cancel order that has been shipped or delivered" },
        { status: 400 },
      );
    }

    // Cancel order and restore stock
    const cancelledOrder = await prisma.$transaction(async (tx) => {
      // Update order status
      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          orderStatus: OrderStatus.CANCELLED,
        },
      });

      // Restore product stock
      for (const item of order.orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQuantity: {
              increment: item.quantity,
            },
          },
        });
      }

      return updated;
    });

    await Messages.orderCancelled(session.user.id, orderId);

    return NextResponse.json({
      message: "Order cancelled successfully",
      data: cancelledOrder,
    });
  } catch (error) {
    console.error("Error cancelling order:", error);
    return NextResponse.json(
      { error: "Failed to cancel order" },
      { status: 500 },
    );
  }
}
