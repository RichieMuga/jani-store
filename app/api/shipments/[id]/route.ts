import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { Messages } from "@/lib/backend/messages";

const updateShipmentSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "PICKED_UP",
      "IN_TRANSIT",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "FAILED",
      "RETURNED",
      "CANCELLED",
    ])
    .optional(),
  carrier: z
    .enum([
      "DHL",
      "FEDEX",
      "UPS",
      "ARAMEX",
      "POSTA_KENYA",
      "G4S",
      "FARGO",
      "SENDY",
      "CUSTOM",
    ])
    .optional(),
  carrierName: z.string().optional(),
  trackingNumber: z.string().optional(),
  estimatedDelivery: z.string().datetime().optional(),
  actualDelivery: z.string().datetime().optional(),
  shippedAt: z.string().datetime().optional(),
  pickupAddress: z.string().optional(),
  pickupDate: z.string().datetime().optional(),
  deliveryAddress: z.string().optional(),
  deliveryNotes: z.string().optional(),
  signature: z.string().optional(),
  receivedBy: z.string().optional(),
  shippingCost: z.number().min(0).optional(),
  insuranceCost: z.number().min(0).optional(),
  weight: z.number().min(0).optional(),
  dimensions: z.string().optional(),
  packageCount: z.number().int().min(1).optional(),
  notes: z.string().optional(),
  metadata: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.null()]),
    )
    .optional(),
});

// =====================================
// GET /api/shipments/[id]
// =====================================
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await requireRole(req, ["ADMIN", "SELLER", "USER"]);
  if (session instanceof NextResponse) return session;

  try {
    const shipment = await prisma.shipment.findUnique({
      where: { id: params.id },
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
                    images: {
                      where: { isCover: true },
                      take: 1,
                    },
                    store: {
                      select: {
                        userId: true,
                      },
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

    // Authorization: ensure user can see this shipment
    if (
      session.user.role === "USER" &&
      shipment.order.user.id !== session.user.id
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (session.user.role === "SELLER") {
      const ownsStore = shipment.order.orderItems.some(
        (item) => item.product.store.userId === session.user.id,
      );
      if (!ownsStore) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    return NextResponse.json({ data: shipment });
  } catch (error) {
    console.error("Error fetching shipment:", error);
    return NextResponse.json(
      { error: "Failed to fetch shipment" },
      { status: 500 },
    );
  }
}

// =====================================
// PATCH /api/shipments/[id]
// =====================================
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updateShipmentSchema.parse(body);

    const shipment = await prisma.shipment.findUnique({
      where: { id: params.id },
      include: {
        order: {
          include: {
            orderItems: {
              include: {
                product: { include: { store: true } },
              },
            },
            user: { select: { id: true } },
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

    if (authCheck.user.role === "SELLER") {
      const ownsStore = shipment.order.orderItems.some(
        (item) => item.product.store.userId === authCheck.user.id,
      );
      if (!ownsStore) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    const updateData: any = {};
    if (validated.status) updateData.status = validated.status;
    if (validated.carrier) updateData.carrier = validated.carrier;
    if (validated.carrierName !== undefined)
      updateData.carrierName = validated.carrierName;
    if (validated.trackingNumber !== undefined)
      updateData.trackingNumber = validated.trackingNumber;
    if (validated.estimatedDelivery)
      updateData.estimatedDelivery = new Date(validated.estimatedDelivery);
    if (validated.actualDelivery)
      updateData.actualDelivery = new Date(validated.actualDelivery);
    if (validated.shippedAt)
      updateData.shippedAt = new Date(validated.shippedAt);
    if (validated.pickupAddress !== undefined)
      updateData.pickupAddress = validated.pickupAddress;
    if (validated.pickupDate)
      updateData.pickupDate = new Date(validated.pickupDate);
    if (validated.deliveryAddress !== undefined)
      updateData.deliveryAddress = validated.deliveryAddress;
    if (validated.deliveryNotes !== undefined)
      updateData.deliveryNotes = validated.deliveryNotes;
    if (validated.signature !== undefined)
      updateData.signature = validated.signature;
    if (validated.receivedBy !== undefined)
      updateData.receivedBy = validated.receivedBy;
    if (validated.shippingCost !== undefined)
      updateData.shippingCost = validated.shippingCost;
    if (validated.insuranceCost !== undefined)
      updateData.insuranceCost = validated.insuranceCost;
    if (validated.weight !== undefined) updateData.weight = validated.weight;
    if (validated.dimensions !== undefined)
      updateData.dimensions = validated.dimensions;
    if (validated.packageCount !== undefined)
      updateData.packageCount = validated.packageCount;
    if (validated.notes !== undefined) updateData.notes = validated.notes;
    if (validated.metadata !== undefined)
      updateData.metadata = validated.metadata;

    const updatedShipment = await prisma.shipment.update({
      where: { id: params.id },
      data: updateData,
      include: {
        order: {
          include: {
            user: { select: { id: true, email: true, name: true } },
            shippingAddress: true,
          },
        },
        trackingEvents: { orderBy: { timestamp: "desc" }, take: 10 },
      },
    });

    if (validated.status) {
      let orderStatus = shipment.order.orderStatus;
      switch (validated.status) {
        case "PICKED_UP":
        case "IN_TRANSIT":
        case "OUT_FOR_DELIVERY":
          orderStatus = "SHIPPED";
          await Messages.orderShipped(
            shipment.order.userId,
            shipment.orderId,
            updatedShipment.trackingNumber ?? "N/A",
            shipment.id,
          );
          break;

        case "DELIVERED":
          orderStatus = "DELIVERED";
          await Messages.orderDelivered(
            shipment.order.userId,
            shipment.orderId,
            shipment.id,
          );
          break;

        case "FAILED":
          orderStatus = "CANCELLED";
          await Messages.deliveryFailed(
            shipment.order.userId,
            shipment.orderId,
            shipment.id,
          );
          break;

        case "RETURNED":
        case "CANCELLED":
          orderStatus = "CANCELLED";
          await Messages.shipmentCancelled(
            shipment.order.userId,
            shipment.orderId,
            shipment.id,
          );
          break;
      }
      await prisma.order.update({
        where: { id: shipment.orderId },
        data: { orderStatus },
      });

      await prisma.shipmentTracking.create({
        data: {
          shipmentId: shipment.id,
          status: validated.status,
          location:
            validated.deliveryAddress || shipment.deliveryAddress || "Unknown",
          description: `Status updated to ${validated.status}`,
          timestamp: new Date(),
        },
      });
    }

    return NextResponse.json({
      message: "Shipment updated",
      data: updatedShipment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 },
      );
    }
    console.error("Error updating shipment:", error);
    return NextResponse.json(
      { error: "Failed to update shipment" },
      { status: 500 },
    );
  }
}

// =====================================
// DELETE /api/shipments/[id]
// =====================================
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const shipment = await prisma.shipment.findUnique({
      where: { id: params.id },
    });

    if (!shipment) {
      return NextResponse.json(
        { error: "Shipment not found" },
        { status: 404 },
      );
    }

    await prisma.shipment.delete({ where: { id: params.id } });

    return NextResponse.json({ message: "Shipment deleted" });
  } catch (error) {
    console.error("Error deleting shipment:", error);
    return NextResponse.json(
      { error: "Failed to delete shipment" },
      { status: 500 },
    );
  }
}
