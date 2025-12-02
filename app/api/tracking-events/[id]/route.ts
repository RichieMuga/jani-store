import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// =====================================
// VALIDATION SCHEMA
// =====================================

const updateTrackingEventSchema = z.object({
  status: z.enum([
    "PENDING",
    "PICKED_UP",
    "IN_TRANSIT",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "FAILED",
    "RETURNED",
    "CANCELLED",
  ]).optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  timestamp: z.string().datetime().optional(),
});

// =====================================
// GET /api/tracking-events/[id] - Get single tracking event
// =====================================
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireRole(req, ["ADMIN", "SELLER", "USER"]);
  if (session instanceof NextResponse) return session;

  try {
    const event = await prisma.shipmentTracking.findUnique({
      where: { id: params.id },
      include: {
        shipment: {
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
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Tracking event not found" },
        { status: 404 }
      );
    }

    // Authorization check
    if (session.user.role === "USER" && event.shipment.order.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized to view this tracking event" },
        { status: 403 }
      );
    }

    if (session.user.role === "SELLER") {
      const ownsStore = event.shipment.order.orderItems.some(
        (item) => item.product.store.userId === session.user.id
      );
      if (!ownsStore) {
        return NextResponse.json(
          { error: "Unauthorized to view this tracking event" },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ data: event });
  } catch (error) {
    console.error("Error fetching tracking event:", error);
    return NextResponse.json(
      { error: "Failed to fetch tracking event" },
      { status: 500 }
    );
  }
}

// =====================================
// PATCH /api/tracking-events/[id] - Update tracking event
// =====================================
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updateTrackingEventSchema.parse(body);

    // Verify event exists
    const event = await prisma.shipmentTracking.findUnique({
      where: { id: params.id },
      include: {
        shipment: {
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
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Tracking event not found" },
        { status: 404 }
      );
    }

    // If seller, verify they own the store
    if (authCheck.user.role === "SELLER") {
      const ownsStore = event.shipment.order.orderItems.some(
        (item) => item.product.store.userId === authCheck.user.id
      );
      if (!ownsStore) {
        return NextResponse.json(
          { error: "Unauthorized to update this tracking event" },
          { status: 403 }
        );
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (validated.status) updateData.status = validated.status;
    if (validated.location !== undefined) updateData.location = validated.location;
    if (validated.description !== undefined) updateData.description = validated.description;
    if (validated.timestamp) updateData.timestamp = new Date(validated.timestamp);

    // Update event
    const updatedEvent = await prisma.shipmentTracking.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({
      message: "Tracking event updated successfully",
      data: updatedEvent,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    console.error("Error updating tracking event:", error);
    return NextResponse.json(
      { error: "Failed to update tracking event" },
      { status: 500 }
    );
  }
}

// =====================================
// DELETE /api/tracking-events/[id] - Delete tracking event
// =====================================
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Verify event exists
    const event = await prisma.shipmentTracking.findUnique({
      where: { id: params.id },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Tracking event not found" },
        { status: 404 }
      );
    }

    // Delete event
    await prisma.shipmentTracking.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Tracking event deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting tracking event:", error);
    return NextResponse.json(
      { error: "Failed to delete tracking event" },
      { status: 500 }
    );
  }
}
