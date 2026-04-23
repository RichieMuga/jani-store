import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { ShipmentStatus, Prisma } from "@prisma/client";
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

// Shared helper — fetch shipment and verify it belongs to the seller's store
async function getShipmentForSeller(shipmentId: string, storeId: string) {
  const shipment = await prisma.shipment.findUnique({
    where: { id:shipmentId },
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

  if (!shipment) return { shipment: null, authorized: false };

  const authorized = shipment.order.orderItems.some(
    (item) => item.product.storeId === storeId,
  );

  return { shipment, authorized };
}

// GET /api/shipments/seller/[shipmentId]
export async function GET(
  req: NextRequest,
  { params }: { params: { shipmentId: string } },
) {
  const authCheck = await requireRole(req, ["SELLER", "ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  const { shipment, authorized } = await getShipmentForSeller(
    params.shipmentId,
    store.id,
  );

  if (!shipment) {
    return NextResponse.json({ error: "Shipment not found" }, { status: 404 });
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  // Re-fetch with full includes for the response
  const full = await prisma.shipment.findUnique({
    where: { id: params.shipmentId },
    include: {
      order: {
        include: {
          user: {
            select: { id: true, email: true, name: true, phone_number: true },
          },
          shippingAddress: true,
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  productName: true,
                  price: true,
                  images: { where: { isCover: true }, take: 1 },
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

  return NextResponse.json({ data: full });
}

// PATCH /api/shipments/seller/[shipmentId]
export async function PATCH(
  req: NextRequest,
  { params }: { params: { shipmentId: string } },
) {
  const authCheck = await requireRole(req, ["SELLER", "ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validated = updateShipmentSchema.parse(body);

    const { shipment, authorized } = await getShipmentForSeller(
      params.shipmentId,
      store.id,
    );

    if (!shipment) {
      return NextResponse.json(
        { error: "Shipment not found" },
        { status: 404 },
      );
    }

    if (!authorized) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const updateData: Prisma.ShipmentUpdateInput = {
      ...(validated.status && { status: validated.status }),
      ...(validated.carrier && { carrier: validated.carrier }),
      ...(validated.carrierName !== undefined && {
        carrierName: validated.carrierName,
      }),
      ...(validated.trackingNumber !== undefined && {
        trackingNumber: validated.trackingNumber,
      }),
      ...(validated.estimatedDelivery && {
        estimatedDelivery: new Date(validated.estimatedDelivery),
      }),
      ...(validated.actualDelivery && {
        actualDelivery: new Date(validated.actualDelivery),
      }),
      ...(validated.shippedAt && { shippedAt: new Date(validated.shippedAt) }),
      ...(validated.pickupAddress !== undefined && {
        pickupAddress: validated.pickupAddress,
      }),
      ...(validated.pickupDate && {
        pickupDate: new Date(validated.pickupDate),
      }),
      ...(validated.deliveryAddress !== undefined && {
        deliveryAddress: validated.deliveryAddress,
      }),
      ...(validated.deliveryNotes !== undefined && {
        deliveryNotes: validated.deliveryNotes,
      }),
      ...(validated.signature !== undefined && {
        signature: validated.signature,
      }),
      ...(validated.receivedBy !== undefined && {
        receivedBy: validated.receivedBy,
      }),
      ...(validated.shippingCost !== undefined && {
        shippingCost: validated.shippingCost,
      }),
      ...(validated.insuranceCost !== undefined && {
        insuranceCost: validated.insuranceCost,
      }),
      ...(validated.weight !== undefined && { weight: validated.weight }),
      ...(validated.dimensions !== undefined && {
        dimensions: validated.dimensions,
      }),
      ...(validated.packageCount !== undefined && {
        packageCount: validated.packageCount,
      }),
      ...(validated.notes !== undefined && { notes: validated.notes }),
      ...(validated.metadata !== undefined && { metadata: validated.metadata }),
    };

    const updatedShipment = await prisma.$transaction(async (tx) => {
      const updated = await tx.shipment.update({
        where: { id: params.shipmentId },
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
              shipment.order.user.id,
              shipment.orderId,
              updated.trackingNumber ?? "N/A",
              shipment.id,
            );
            break;

          case "DELIVERED":
            orderStatus = "DELIVERED";
            await Messages.orderDelivered(
              shipment.order.user.id,
              shipment.orderId,
              shipment.id,
            );
            break;

          case "FAILED":
            orderStatus = "CANCELLED";
            await Messages.deliveryFailed(
              shipment.order.user.id,
              shipment.orderId,
              shipment.id,
            );
            break;

          case "RETURNED":
          case "CANCELLED":
            orderStatus = "CANCELLED";
            await Messages.shipmentCancelled(
              shipment.order.user.id,
              shipment.orderId,
              shipment.id,
            );
            break;
        }

        await tx.order.update({
          where: { id: shipment.orderId },
          data: { orderStatus },
        });

        await tx.shipmentTracking.create({
          data: {
            shipmentId: shipment.id,
            status: validated.status as ShipmentStatus,
            location:
              validated.deliveryAddress ??
              shipment.deliveryAddress ??
              "Unknown",
            description: `Status updated to ${validated.status}`,
            timestamp: new Date(),
          },
        });
      }

      return updated;
    });

    return NextResponse.json({
      message: "Shipment updated",
      data: updatedShipment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    console.error("PATCH /api/shipments/seller/[shipmentId] error:", error);
    return NextResponse.json(
      { error: "Failed to update shipment" },
      { status: 500 },
    );
  }
}
