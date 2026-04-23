import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { Messages } from "@/lib/backend/messages";

const returnSchema = z.object({
  reason: z.string().min(10, "Return reason must be at least 10 characters"),
  notes: z.string().optional(),
  approve: z.boolean().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { shipmentId: string } },
) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  try {
    const shipment = await prisma.shipment.findUnique({
      where: { id: params.shipmentId },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
                phone_number: true,
              },
            },
            shippingAddress: true,
            orderItems: {
              include: {
                product: {
                  select: {
                    id: true,
                    productName: true,
                    price: true,
                    storeId: true,
                    images: {
                      where: { isCover: true },
                      take: 1,
                    },
                  },
                },
              },
            },
          },
        },
        trackingEvents: {
          orderBy: { timestamp: "desc" },
          take: 20,
        },
      },
    });

    if (!shipment) {
      return NextResponse.json(
        { error: "Shipment not found" },
        { status: 404 },
      );
    }

    // Ensure this shipment belongs to the seller's store
    const ownsProduct = shipment.order.orderItems.some(
      (item) => item.product.storeId === store.id,
    );

    if (!ownsProduct) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    return NextResponse.json({ data: shipment });
  } catch (error) {
    console.error("GET /api/shipments/seller/[shipmentId] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch shipment" },
      { status: 500 },
    );
  }
}

// POST /api/shipments/seller/[shipmentId]/return
export async function POST(
  req: NextRequest,
  { params }: { params: { shipmentId: string } },
) {
  const authCheck = await requireRole(req, ["SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validated = returnSchema.parse(body);

    const shipment = await prisma.shipment.findUnique({
      where: { shipmentId: params.shipmentId },
      include: {
        order: {
          include: {
            user: { select: { id: true } },
            orderItems: {
              include: { product: { select: { storeId: true } } },
            },
          },
        },
      },
    });

    if (!shipment) {
      return NextResponse.json(
        { error: "Shipment not found" },
        { status: 404 },
      );
    }

    // Verify shipment belongs to this seller's store
    const ownsProduct = shipment.order.orderItems.some(
      (item) => item.product.storeId === store.id,
    );

    if (!ownsProduct) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (!["DELIVERED", "OUT_FOR_DELIVERY"].includes(shipment.status)) {
      return NextResponse.json(
        { error: "Only delivered shipments can be returned" },
        { status: 400 },
      );
    }

    // Seller approving a customer's return request
    if (validated.approve) {
      if (!shipment.returnRequested) {
        return NextResponse.json(
          { error: "No return request found for this shipment" },
          { status: 400 },
        );
      }

      const returnTrackingNumber = `RTN-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 9)
        .toUpperCase()}`;

      const updatedShipment = await prisma.$transaction(async (tx) => {
        const updated = await tx.shipment.update({
          where: { shipmentId: params.shipmentId },
          data: {
            returnApproved: true,
            returnApprovedAt: new Date(),
            returnTrackingNumber,
            status: "RETURNED",
          },
        });

        await tx.order.update({
          where: { id: shipment.orderId },
          data: { orderStatus: "CANCELLED" },
        });

        await tx.shipmentTracking.create({
          data: {
            shipmentId: shipment.id,
            status: "RETURNED",
            location: "Return Processing Center",
            description: `Return approved. Return tracking number: ${returnTrackingNumber}`,
            timestamp: new Date(),
          },
        });

        return updated;
      });

      await Messages.returnApproved(
        shipment.order.user.id,
        shipment.orderId,
        shipment.id,
        returnTrackingNumber,
      );

      return NextResponse.json({
        message: "Return approved successfully",
        data: updatedShipment,
        returnTrackingNumber,
      });
    }

    // Seller initiating a return on behalf of customer
    const updatedShipment = await prisma.$transaction(async (tx) => {
      const updated = await tx.shipment.update({
        where: { id: params.shipmentId },
        data: {
          returnRequested: true,
          returnReason: validated.reason,
          returnRequestedAt: new Date(),
          ...(validated.notes && { notes: validated.notes }),
        },
      });

      await tx.shipmentTracking.create({
        data: {
          shipmentId: shipment.id,
          status: "RETURNED",
          location: shipment.deliveryAddress ?? "Customer Location",
          description: `Return initiated by seller. Reason: ${validated.reason}`,
          timestamp: new Date(),
        },
      });

      return updated;
    });

    await Messages.returnRequested(
      shipment.order.user.id,
      shipment.orderId,
      shipment.id,
      validated.reason,
    );

    return NextResponse.json({
      message: "Return request submitted successfully",
      data: updatedShipment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    console.error(
      "POST /api/shipments/seller/[shipmentId]/return error:",
      error,
    );
    return NextResponse.json(
      { error: "Failed to process return" },
      { status: 500 },
    );
  }
}
