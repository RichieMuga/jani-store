import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { ShipmentStatus } from "@prisma/client";
import { z } from "zod";
import { Messages } from "@/lib/backend/messages";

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

// GET /api/shipments/seller
export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(100, parseInt(searchParams.get("limit") ?? "10"));
    const skip = (page - 1) * limit;

    const rawStatus = searchParams.get("status") as ShipmentStatus | null;
    const status =
      rawStatus && Object.values(ShipmentStatus).includes(rawStatus)
        ? rawStatus
        : null;
    const trackingNumber = searchParams.get("trackingNumber");

    const storeFilter = {
      order: {
        orderItems: {
          some: { product: { storeId: store.id } },
        },
      },
    };

    const [shipments, total] = await Promise.all([
      prisma.shipment.findMany({
        where: {
          ...storeFilter,
          ...(status && { status }),
          ...(trackingNumber && {
            trackingNumber: { contains: trackingNumber, mode: "insensitive" },
          }),
        },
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
                      images: { where: { isCover: true }, take: 1 },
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
        },
      }),
      prisma.shipment.count({ where: storeFilter }),
    ]);

    return NextResponse.json({
      data: shipments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/shipments/seller error:", error);
    return NextResponse.json(
      { error: "Failed to fetch shipments" },
      { status: 500 },
    );
  }
}

// POST /api/shipments/seller
export async function POST(req: NextRequest) {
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
    const validated = createShipmentSchema.parse(body);

    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
      include: {
        shippingAddress: true,
        user: { select: { id: true } },
        orderItems: {
          include: { product: { select: { storeId: true } } },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const ownsProduct = order.orderItems.some(
      (item) => item.product.storeId === store.id,
    );

    if (!ownsProduct) {
      return NextResponse.json(
        { error: "This order contains no products from your store" },
        { status: 403 },
      );
    }

    const existingShipment = await prisma.shipment.findUnique({
      where: { orderId: validated.orderId },
    });

    if (existingShipment) {
      return NextResponse.json(
        { error: "A shipment already exists for this order" },
        { status: 409 },
      );
    }

    const shipment = await prisma.$transaction(async (tx) => {
      const created = await tx.shipment.create({
        data: {
          orderId: validated.orderId,
          carrier: validated.carrier,
          carrierName: validated.carrierName,
          trackingNumber: validated.trackingNumber,
          estimatedDelivery: validated.estimatedDelivery
            ? new Date(validated.estimatedDelivery)
            : null,
          shippedAt: validated.shippedAt ? new Date(validated.shippedAt) : null,
          pickupAddress: validated.pickupAddress,
          pickupDate: validated.pickupDate
            ? new Date(validated.pickupDate)
            : null,
          deliveryAddress:
            validated.deliveryAddress ?? order.shippingAddress?.city,
          deliveryNotes: validated.deliveryNotes,
          shippingCost: validated.shippingCost,
          insuranceCost: validated.insuranceCost,
          weight: validated.weight,
          dimensions: validated.dimensions,
          packageCount: validated.packageCount,
          notes: validated.notes,
          metadata: validated.metadata,
          status: "PENDING",
        },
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

      await tx.order.update({
        where: { id: validated.orderId },
        data: { orderStatus: "PROCESSING" },
      });

      await tx.shipmentTracking.create({
        data: {
          shipmentId: created.id,
          status: "PENDING",
          location: validated.pickupAddress ?? "Warehouse",
          description: "Shipment created and pending pickup",
          timestamp: new Date(),
        },
      });

      return created;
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
    console.error("POST /api/shipments/seller error:", error);
    return NextResponse.json(
      { error: "Failed to create shipment" },
      { status: 500 },
    );
  }
}
