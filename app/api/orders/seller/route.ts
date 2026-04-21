import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { OrderStatus, ShipmentCarrier, ShipmentStatus } from "@prisma/client";

const updateOrderSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  orderStatus: z.enum([OrderStatus.SHIPPED, OrderStatus.CANCELLED]),
  // Shipment fields — strongly recommended when marking as SHIPPED
  trackingNumber: z.string().optional().nullable(),
  carrier: z
    .nativeEnum(ShipmentCarrier)
    .optional()
    .default(ShipmentCarrier.CUSTOM),
  carrierName: z.string().optional().nullable(),
  estimatedDelivery: z.string().datetime().optional().nullable(),
  shippingCost: z.number().min(0).optional().default(0),
  // Cancellation
  cancellationReason: z.string().optional().nullable(),
});

/**
 * GET /api/orders/seller
 * Get all orders that contain products belonging to the authenticated seller's stores.
 *
 * Query Parameters:
 * - page: number (default: 1)
 * - limit: number (default: 10)
 * - storeId: string (filter by a specific store — must belong to the seller)
 * - status: OrderStatus (filter by order status)
 * - search: string (search by order ID or customer name/email)
 * - sortBy: createdAt | totalPrice (default: createdAt)
 * - sortOrder: asc | desc (default: desc)
 *
 * Required role: SELLER, ADMIN
 *
 * @returns Paginated orders containing the seller's products,
 *          with orderItems scoped only to this seller's products.
 */
export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const sellerId = authCheck.user.id;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const storeId = searchParams.get("storeId");
    const status = searchParams.get("status") as OrderStatus | null;
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = (searchParams.get("sortOrder") || "desc") as
      | "asc"
      | "desc";
    const skip = (page - 1) * limit;

    // Resolve all stores belonging to this seller
    const sellerStores = await prisma.store.findMany({
      where: { userId: sellerId },
      select: { id: true },
    });

    if (sellerStores.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      });
    }

    const sellerStoreIds = sellerStores.map((s) => s.id);

    // If a storeId filter is requested, verify ownership
    let effectiveStoreIds = sellerStoreIds;
    if (storeId) {
      if (!sellerStoreIds.includes(storeId)) {
        return NextResponse.json(
          { success: false, error: "Forbidden - Store does not belong to you" },
          { status: 403 },
        );
      }
      effectiveStoreIds = [storeId];
    }

    // Hide PENDING orders (unpaid) — sellers only act on paid orders
    const where: any = {
      orderStatus: { not: OrderStatus.PENDING },
      orderItems: {
        some: {
          product: { storeId: { in: effectiveStoreIds } },
        },
      },
    };

    if (status) {
      where.orderStatus = status;
    }

    if (search) {
      where.OR = [
        { id: { contains: search, mode: "insensitive" } },
        {
          user: {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { firstName: { contains: search, mode: "insensitive" } },
              { lastName: { contains: search, mode: "insensitive" } },
            ],
          },
        },
      ];
    }

    const allowedSortFields = ["createdAt", "totalPrice"];
    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [safeSortBy]: sortOrder },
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
          pickupStation: {
            select: {
              id: true,
              stationName: true,
              stationCode: true,
              address: true,
              city: true,
              region: true,
              phoneNumber: true,
            },
          },
          promo: {
            select: {
              id: true,
              promoCode: true,
              promoName: true,
              discountValue: true,
            },
          },
          // Scope orderItems to this seller's products only
          orderItems: {
            where: {
              product: { storeId: { in: effectiveStoreIds } },
            },
            include: {
              product: {
                select: {
                  id: true,
                  productName: true,
                  price: true,
                  SKU: true,
                  isDigital: true,
                  storeId: true,
                  store: {
                    select: { id: true, storeName: true },
                  },
                  images: {
                    where: { isCover: true },
                    take: 1,
                    select: { imageUrl: true, caption: true },
                  },
                },
              },
            },
          },
          payments: {
            select: {
              id: true,
              amount: true,
              paymentStatus: true,
              paymentMethod: true,
              createdAt: true,
            },
          },
          shipment: {
            select: {
              id: true,
              shipmentId: true,
              trackingNumber: true,
              carrier: true,
              carrierName: true,
              status: true,
              estimatedDelivery: true,
              actualDelivery: true,
              shippedAt: true,
              isPickup: true,
              pickupCode: true,
              pickupStation: {
                select: {
                  id: true,
                  stationName: true,
                  stationCode: true,
                  address: true,
                  city: true,
                },
              },
              createdAt: true,
            },
          },
          _count: {
            select: { orderItems: true },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching seller orders:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/orders/seller
 * Update the fulfillment status of an order containing the seller's products.
 *
 * Sellers may only transition orders to:
 *   SHIPPED   — attach tracking info; creates/updates the Shipment record and
 *               adds a ShipmentTracking event.
 *   CANCELLED — restocks the seller's items and records a tracking event.
 *
 * Orders already in DELIVERED or CANCELLED are locked and cannot be changed.
 *
 * Body (JSON):
 * - orderId: string (required)
 * - orderStatus: "SHIPPED" | "CANCELLED" (required)
 * - trackingNumber: string (recommended when SHIPPED)
 * - carrier: ShipmentCarrier enum value (default: CUSTOM)
 * - carrierName: string (human-readable carrier name)
 * - estimatedDelivery: ISO datetime string
 * - shippingCost: number (default: 0, used when creating a new Shipment record)
 * - cancellationReason: string (optional, for CANCELLED)
 *
 * Required role: SELLER, ADMIN
 */
export async function PATCH(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const sellerId = authCheck.user.id;

  try {
    const body = await req.json();
    const validated = updateOrderSchema.parse(body);

    // Resolve seller's stores
    const sellerStores = await prisma.store.findMany({
      where: { userId: sellerId },
      select: { id: true },
    });

    const sellerStoreIds = sellerStores.map((s) => s.id);

    if (sellerStoreIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "You have no stores" },
        { status: 403 },
      );
    }

    // Fetch order with items and existing shipment
    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
      include: {
        orderItems: {
          include: {
            product: {
              select: { id: true, storeId: true, stockQuantity: true },
            },
          },
        },
        shipment: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 },
      );
    }

    // Verify this seller has at least one item in the order
    const sellerItems = order.orderItems.filter((item) =>
      sellerStoreIds.includes(item.product.storeId),
    );

    if (sellerItems.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden - This order contains no products from your stores",
        },
        { status: 403 },
      );
    }

    // Lock check — cannot mutate terminal states
    const lockedStatuses: OrderStatus[] = [
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
    ];

    if (lockedStatuses.includes(order.orderStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot update an order that is already ${order.orderStatus}`,
        },
        { status: 409 },
      );
    }

    if (
      validated.orderStatus === OrderStatus.SHIPPED &&
      order.orderStatus === OrderStatus.SHIPPED
    ) {
      return NextResponse.json(
        { success: false, error: "Order is already marked as shipped" },
        { status: 409 },
      );
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // 1. Update order status
      const updated = await tx.order.update({
        where: { id: order.id },
        data: { orderStatus: validated.orderStatus },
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
          pickupStation: {
            select: {
              id: true,
              stationName: true,
              address: true,
              city: true,
              region: true,
            },
          },
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  productName: true,
                  price: true,
                  SKU: true,
                  storeId: true,
                  store: { select: { id: true, storeName: true } },
                  images: {
                    where: { isCover: true },
                    take: 1,
                    select: { imageUrl: true },
                  },
                },
              },
            },
          },
          payments: {
            select: {
              id: true,
              amount: true,
              paymentStatus: true,
              paymentMethod: true,
            },
          },
          shipment: true,
        },
      });

      if (validated.orderStatus === OrderStatus.SHIPPED) {
        const now = new Date();
        const shipmentStatus = ShipmentStatus.IN_TRANSIT;

        const shipmentPayload = {
          trackingNumber: validated.trackingNumber ?? null,
          // ShipmentCarrier enum — validated by zod, defaults to CUSTOM
          carrier: validated.carrier,
          carrierName: validated.carrierName ?? null,
          estimatedDelivery: validated.estimatedDelivery
            ? new Date(validated.estimatedDelivery)
            : null,
          shippedAt: now,
          status: shipmentStatus,
          // shippingCost is required (no default in schema)
          shippingCost: validated.shippingCost,
        };

        let shipmentId: string;

        if (order.shipment) {
          // Shipment already exists (e.g. created at order time for pickup) — update it
          const s = await tx.shipment.update({
            where: { id: order.shipment.id },
            data: shipmentPayload,
          });
          shipmentId = s.id;
        } else {
          // Create a new shipment record
          const s = await tx.shipment.create({
            data: {
              ...shipmentPayload,
              shipmentId: `SHP-${Date.now()}-${Math.random()
                .toString(36)
                .substring(2, 7)
                .toUpperCase()}`,
              orderId: order.id,
            },
          });
          shipmentId = s.id;
        }

        // Record a tracking event
        await tx.shipmentTracking.create({
          data: {
            shipmentId,
            status: shipmentStatus,
            description: validated.carrierName
              ? `Order shipped via ${validated.carrierName}${validated.trackingNumber
                ? ` — tracking: ${validated.trackingNumber}`
                : ""
              }`
              : "Order has been shipped",
            timestamp: now,
          },
        });
      }

      if (validated.orderStatus === OrderStatus.CANCELLED) {
        // Restock only this seller's items
        for (const item of sellerItems) {
          await tx.product.update({
            where: { id: item.product.id },
            data: { stockQuantity: { increment: item.quantity } },
          });
        }

        // Cancel and log the shipment if one exists
        if (order.shipment) {
          await tx.shipment.update({
            where: { id: order.shipment.id },
            data: { status: ShipmentStatus.CANCELLED },
          });

          await tx.shipmentTracking.create({
            data: {
              shipmentId: order.shipment.id,
              status: ShipmentStatus.CANCELLED,
              description: validated.cancellationReason
                ? `Order cancelled: ${validated.cancellationReason}`
                : "Order cancelled by seller",
              timestamp: new Date(),
            },
          });
        }
      }

      return updated;
    });

    const isShipped = validated.orderStatus === OrderStatus.SHIPPED;

    return NextResponse.json({
      success: true,
      message: isShipped
        ? "Order marked as shipped successfully"
        : "Order cancelled successfully",
      data: updatedOrder,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 },
      );
    }

    console.error("Error updating seller order:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update order" },
      { status: 500 },
    );
  }
}
