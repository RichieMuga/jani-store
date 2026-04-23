import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { Prisma } from "@prisma/client";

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
    const limit = Math.min(100, parseInt(searchParams.get("limit") ?? "20"));
    const skip = (page - 1) * limit;
    const now = new Date();

    const filter: Prisma.ShipmentWhereInput = {
      status: { in: ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"] },
      estimatedDelivery: { lt: now },
      order: {
        orderItems: {
          some: { product: { storeId: store.id } },
        },
      },
    };

    const [shipments, total] = await Promise.all([
      prisma.shipment.findMany({
        where: filter,
        skip,
        take: limit,
        orderBy: { estimatedDelivery: "asc" },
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
                      store: { select: { id: true, storeName: true } },
                    },
                  },
                },
              },
            },
          },
          pickupStation: true,
          trackingEvents: {
            orderBy: { timestamp: "desc" },
            take: 5,
          },
        },
      }),
      prisma.shipment.count({ where: filter }),
    ]);

    const shipmentsWithDelay = shipments.map((shipment) => ({
      ...shipment,
      delayDays: shipment.estimatedDelivery
        ? Math.ceil(
          (now.getTime() - shipment.estimatedDelivery.getTime()) /
          (1000 * 60 * 60 * 24),
        )
        : 0,
    }));

    return NextResponse.json({
      data: shipmentsWithDelay,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/shipments/seller/delayed error:", error);
    return NextResponse.json(
      { error: "Failed to fetch delayed shipments" },
      { status: 500 },
    );
  }
}
