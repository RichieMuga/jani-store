import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import z from "zod"
// =====================================
// POST /api/shipments/[id]/reschedule - Reschedule failed delivery
// =====================================
const rescheduleSchema = z.object({
  newEstimatedDelivery: z.string().datetime(),
  reason: z.string().min(1, "Reason is required"),
  notes: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = rescheduleSchema.parse(body);

    const shipment = await prisma.shipment.findUnique({
      where: { id: params.id },
      include: {
        order: {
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
          },
        },
      },
    });

    if (!shipment) {
      return NextResponse.json(
        { error: "Shipment not found" },
        { status: 404 }
      );
    }

    // Authorization check for sellers
    if (authCheck.user.role === "SELLER") {
      const ownsStore = shipment.order.orderItems.some(
        (item) => item.product.store.userId === authCheck.user.id
      );
      if (!ownsStore) {
        return NextResponse.json(
          { error: "Unauthorized to reschedule this shipment" },
          { status: 403 }
        );
      }
    }

    // Check if shipment can be rescheduled
    const rescheduleableStatuses = ["FAILED", "OUT_FOR_DELIVERY", "IN_TRANSIT"];
    if (!rescheduleableStatuses.includes(shipment.status)) {
      return NextResponse.json(
        { error: `Cannot reschedule shipment with status: ${shipment.status}` },
        { status: 400 }
      );
    }

    // Update shipment
    const updatedShipment = await prisma.shipment.update({
      where: { id: params.id },
      data: {
        estimatedDelivery: new Date(validated.newEstimatedDelivery),
        rescheduleCount: { increment: 1 },
        lastRescheduledAt: new Date(),
        rescheduleReason: validated.reason,
        notes: validated.notes || shipment.notes,
      },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
      },
    });

    // Create tracking event
    await prisma.shipmentTracking.create({
      data: {
        shipmentId: params.id,
        status: shipment.status,
        location: shipment.deliveryAddress || "Unknown",
        description: `Delivery rescheduled. Reason: ${validated.reason}. New estimated delivery: ${new Date(validated.newEstimatedDelivery).toLocaleDateString()}`,
        timestamp: new Date(),
      },
    });

    return NextResponse.json({
      message: "Shipment rescheduled successfully",
      data: updatedShipment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    console.error("Error rescheduling shipment:", error);
    return NextResponse.json(
      { error: "Failed to reschedule shipment" },
      { status: 500 }
    );
  }
}

