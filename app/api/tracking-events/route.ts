import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// =====================================
// VALIDATION SCHEMA
// =====================================

const createTrackingEventSchema = z.object({
  shipmentId: z.string().min(1, "Shipment ID is required"),
  status: z.enum([
    "PENDING",
    "PICKED_UP",
    "IN_TRANSIT",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "FAILED",
    "RETURNED",
    "CANCELLED",
  ]),
  location: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  timestamp: z.string().datetime().optional(),
});

// =====================================
// GET /api/tracking-events - Get tracking events
// =====================================
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const shipmentId = searchParams.get("shipmentId");
    const trackingNumber = searchParams.get("trackingNumber");
    const orderId = searchParams.get("orderId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    
    const skip = (page - 1) * limit;

    if (!shipmentId && !trackingNumber && !orderId) {
      return NextResponse.json(
        { error: "Shipment ID, tracking number, or order ID is required" },
        { status: 400 }
      );
    }

    // Find shipment
    let shipment;

    if (shipmentId) {
      shipment = await prisma.shipment.findFirst({
        where: {
          OR: [
            { id: shipmentId },
            { shipmentId: shipmentId },
          ],
        },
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
    } else if (trackingNumber) {
      shipment = await prisma.shipment.findFirst({
        where: { trackingNumber },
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
    } else if (orderId) {
      shipment = await prisma.shipment.findFirst({
        where: { orderId },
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
    }

    if (!shipment) {
      return NextResponse.json(
        { error: "Shipment not found" },
        { status: 404 }
      );
    }

    // Authorization check
    if (session.user.role === "USER" && shipment.order.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized to view this shipment" },
        { status: 403 }
      );
    }

    if (session.user.role === "SELLER") {
      const ownsStore = shipment.order.orderItems.some(
        (item) => item.product.store.userId === session.user.id
      );
      if (!ownsStore) {
        return NextResponse.json(
          { error: "Unauthorized to view this shipment" },
          { status: 403 }
        );
      }
    }

    // Fetch tracking events
    const [events, total] = await Promise.all([
      prisma.shipmentTracking.findMany({
        where: { shipmentId: shipment.id },
        skip,
        take: limit,
        orderBy: { timestamp: "desc" },
      }),
      prisma.shipmentTracking.count({ where: { shipmentId: shipment.id } }),
    ]);

    // Include shipment details in response
    return NextResponse.json({
      shipment: {
        id: shipment.id,
        shipmentId: shipment.shipmentId,
        trackingNumber: shipment.trackingNumber,
        carrier: shipment.carrier,
        carrierName: shipment.carrierName,
        status: shipment.status,
        estimatedDelivery: shipment.estimatedDelivery,
        actualDelivery: shipment.actualDelivery,
        shippedAt: shipment.shippedAt,
        deliveryAddress: shipment.deliveryAddress,
        packageCount: shipment.packageCount,
        orderId: shipment.orderId,
      },
      data: events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching tracking events:", error);
    return NextResponse.json(
      { error: "Failed to fetch tracking events" },
      { status: 500 }
    );
  }
}

// =====================================
// POST /api/tracking-events - Add tracking event
// =====================================
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = createTrackingEventSchema.parse(body);

    // Verify shipment exists
    const shipment = await prisma.shipment.findFirst({
      where: {
        OR: [
          { id: validated.shipmentId },
          { shipmentId: validated.shipmentId },
        ],
      },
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

    // If seller, verify they own the store
    if (authCheck.user.role === "SELLER") {
      const ownsStore = shipment.order.orderItems.some(
        (item) => item.product.store.userId === authCheck.user.id
      );
      if (!ownsStore) {
        return NextResponse.json(
          { error: "Unauthorized to add tracking event for this shipment" },
          { status: 403 }
        );
      }
    }

    // Create tracking event
    const event = await prisma.shipmentTracking.create({
      data: {
        shipmentId: shipment.id,
        status: validated.status,
        location: validated.location,
        description: validated.description,
        timestamp: validated.timestamp ? new Date(validated.timestamp) : new Date(),
      },
    });

    // Update shipment status if it's different
    if (shipment.status !== validated.status) {
      await prisma.shipment.update({
        where: { id: shipment.id },
        data: { status: validated.status },
      });

      // Update order status based on shipment status
      let orderStatus = shipment.order.orderStatus;
      
      switch (validated.status) {
        case "PICKED_UP":
        case "IN_TRANSIT":
        case "OUT_FOR_DELIVERY":
          orderStatus = "SHIPPED";
          break;
        case "DELIVERED":
          orderStatus = "DELIVERED";
          break;
        case "FAILED":
        case "RETURNED":
        case "CANCELLED":
          orderStatus = "CANCELLED";
          break;
      }

      await prisma.order.update({
        where: { id: shipment.orderId },
        data: { orderStatus },
      });
    }

    return NextResponse.json(
      { message: "Tracking event added successfully", data: event },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    console.error("Error creating tracking event:", error);
    return NextResponse.json(
      { error: "Failed to create tracking event" },
      { status: 500 }
    );
  }
}
