import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { Messages } from "@/lib/backend/messages";

const rescheduleSchema = z.object({
  shipmentId: z.string().min(1, "Shipment ID is required"),
  newEstimatedDelivery: z.string().datetime(),
  reason: z.string().min(1, "Reason is required"),
  notes: z.string().optional(),
});

const RESCHEDULEABLE_STATUSES = ["FAILED", "OUT_FOR_DELIVERY", "IN_TRANSIT"];

// POST /api/shipments/seller/reschedule
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  // Find this seller's store
  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validated = rescheduleSchema.parse(body);

    const shipment = await prisma.shipment.findUnique({
      where: { shipmentId: validated.shipmentId },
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

    // Verify this shipment belongs to the seller's store
    const ownsProduct = shipment.order.orderItems.some(
      (item) => item.product.storeId === store.id,
    );

    if (!ownsProduct) {
      return NextResponse.json(
        { error: "You are not authorised to reschedule this shipment" },
        { status: 403 },
      );
    }

    if (!RESCHEDULEABLE_STATUSES.includes(shipment.status)) {
      return NextResponse.json(
        {
          error: `Cannot reschedule a shipment with status "${shipment.status}"`,
        },
        { status: 400 },
      );
    }

    const newDate = new Date(validated.newEstimatedDelivery);

    const updatedShipment = await prisma.$transaction(async (tx) => {
      const updated = await tx.shipment.update({
        where: { shipmentId: validated.shipmentId },
        data: {
          estimatedDelivery: newDate,
          rescheduleCount: { increment: 1 },
          lastRescheduledAt: new Date(),
          rescheduleReason: validated.reason,
          ...(validated.notes && { notes: validated.notes }),
        },
        include: {
          order: {
            include: {
              user: { select: { id: true } },
            },
          },
        },
      });

      await tx.shipmentTracking.create({
        data: {
          shipmentId: shipment.id,
          status: shipment.status,
          location: shipment.deliveryAddress ?? "Unknown",
          description: `Delivery rescheduled — Reason: ${validated.reason}. New date: ${newDate.toLocaleDateString("en-KE")}`,
          timestamp: new Date(),
        },
      });

      return updated;
    });

    await Messages.deliveryRescheduled(
      updatedShipment.order.user.id,
      shipment.orderId,
      shipment.id,
      newDate,
      validated.reason,
    );

    return NextResponse.json({
      message: "Shipment rescheduled successfully",
      data: updatedShipment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    console.error("POST /api/shipments/seller/reschedule error:", error);
    return NextResponse.json(
      { error: "Failed to reschedule shipment" },
      { status: 500 },
    );
  }
}
