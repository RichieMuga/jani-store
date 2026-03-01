import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { Messages } from "@/lib/backend/messages";

// =====================================
// VALIDATION SCHEMAS
// =====================================

const createShipmentSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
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
    .default("CUSTOM"),
  carrierName: z.string().optional(),
  trackingNumber: z.string().optional(),
  estimatedDelivery: z.string().datetime().optional(),
  shippedAt: z.string().datetime().optional(),
  pickupAddress: z.string().optional(),
  pickupDate: z.string().datetime().optional(),
  deliveryAddress: z.string().optional(),
  deliveryNotes: z.string().optional(),
  shippingCost: z.number().min(0).default(0),
  insuranceCost: z.number().min(0).default(0),
  weight: z.number().min(0).optional(),
  dimensions: z.string().optional(),
  packageCount: z.number().int().min(1).default(1),
  notes: z.string().optional(),
  metadata: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.null()]),
    )
    .optional(),
});

// =====================================
// GET /api/shipments — List all shipments (with role-based scoping)
// =====================================
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");
    const orderId = searchParams.get("orderId");
    const trackingNumber = searchParams.get("trackingNumber");
    const carrier = searchParams.get("carrier");
    const userId = searchParams.get("userId");

    const skip = (page - 1) * limit;

    // Build filter based on user role
    const filter: any = {};

    // Customers can only see their own shipments
    if (session.user.role === "USER") {
      filter.order = {
        userId: session.user.id,
      };
    }

    // Sellers can only see shipments from their own stores
    if (session.user.role === "SELLER") {
      filter.order = {
        orderItems: {
          some: {
            product: {
              store: {
                userId: session.user.id,
              },
            },
          },
        },
      };
    }

    // Admins can optionally filter by any user's ID
    if (session.user.role === "ADMIN" && userId) {
      filter.order = {
        userId: userId,
      };
    }

    // Apply additional filters
    if (status) filter.status = status;
    if (orderId) filter.orderId = orderId;
    if (trackingNumber)
      filter.trackingNumber = { contains: trackingNumber, mode: "insensitive" };
    if (carrier) filter.carrier = carrier;

    const [shipments, total] = await Promise.all([
      prisma.shipment.findMany({
        where: filter,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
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
                    },
                  },
                },
              },
            },
          },
          trackingEvents: {
            orderBy: { timestamp: "desc" },
            take: 5,
          },
          _count: {
            select: {
              trackingEvents: true,
            },
          },
        },
      }),
      prisma.shipment.count({ where: filter }),
    ]);

    return NextResponse.json({
      data: shipments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching shipments:", error);
    return NextResponse.json(
      { error: "Failed to fetch shipments" },
      { status: 500 },
    );
  }
}

// =====================================
// POST /api/shipments — Create a new shipment
// =====================================
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = createShipmentSchema.parse(body);

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
      include: {
        shippingAddress: true,
        user: { select: { id: true } },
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
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // If seller, verify they own at least one product in the order
    if (authCheck.user.role === "SELLER") {
      const ownsStore = order.orderItems.some(
        (item) => item.product.store.userId === authCheck.user.id,
      );
      if (!ownsStore) {
        return NextResponse.json(
          { error: "Unauthorized to create shipment for this order" },
          { status: 403 },
        );
      }
    }

    // Prevent duplicate shipments for the same order
    const existingShipment = await prisma.shipment.findUnique({
      where: { orderId: validated.orderId },
    });

    if (existingShipment) {
      return NextResponse.json(
        { error: "Shipment already exists for this order" },
        { status: 400 },
      );
    }

    // Prepare shipment data
    const shipmentData = {
      orderId: validated.orderId,
      carrier: validated.carrier,
      carrierName: validated.carrierName,
      trackingNumber: validated.trackingNumber,
      estimatedDelivery: validated.estimatedDelivery
        ? new Date(validated.estimatedDelivery)
        : null,
      shippedAt: validated.shippedAt ? new Date(validated.shippedAt) : null,
      pickupAddress: validated.pickupAddress,
      pickupDate: validated.pickupDate ? new Date(validated.pickupDate) : null,
      deliveryAddress: validated.deliveryAddress || order.shippingAddress?.city,
      deliveryNotes: validated.deliveryNotes,
      shippingCost: validated.shippingCost,
      insuranceCost: validated.insuranceCost,
      weight: validated.weight,
      dimensions: validated.dimensions,
      packageCount: validated.packageCount,
      notes: validated.notes,
      metadata: validated.metadata,
      status: "PENDING" as const,
    };

    // Create the shipment
    const shipment = await prisma.shipment.create({
      data: shipmentData,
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
          },
        },
      },
    });

    // Update order status to PROCESSING
    await prisma.order.update({
      where: { id: validated.orderId },
      data: { orderStatus: "PROCESSING" },
    });

    // Create initial tracking event
    await prisma.shipmentTracking.create({
      data: {
        shipmentId: shipment.id,
        status: "PENDING",
        location: validated.pickupAddress || "Warehouse",
        description: "Shipment created and pending pickup",
        timestamp: new Date(),
      },
    });

    await Messages.orderShipped(
      order.user.id,
      validated.orderId,
      validated.trackingNumber ?? "Pending",
      shipment.id,
    );

    return NextResponse.json(
      { message: "Shipment created successfully", data: shipment },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    console.error("Error creating shipment:", error);
    return NextResponse.json(
      { error: "Failed to create shipment" },
      { status: 500 },
    );
  }
}
