import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";

export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const storeId = searchParams.get("storeId");
    
    const skip = (page - 1) * limit;
    const now = new Date();

    // Build filter
    const filter: any = {
      status: {
        in: ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"],
      },
      estimatedDelivery: {
        lt: now, // Estimated delivery date has passed
      },
    };

    // If seller, only show their shipments
    if (authCheck.user.role === "SELLER") {
      filter.order = {
        orderItems: {
          some: {
            product: {
              store: {
                userId: authCheck.user.id,
              },
            },
          },
        },
      };
    }

    // Admin can filter by store
    if (authCheck.user.role === "ADMIN" && storeId) {
      filter.order = {
        orderItems: {
          some: {
            product: {
              storeId: storeId,
            },
          },
        },
      };
    }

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
                      store: {
                        select: {
                          id: true,
                          storeName: true,
                        },
                      },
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

    // Calculate delay days for each shipment
    const shipmentsWithDelay = shipments.map((shipment) => {
      const delayDays = shipment.estimatedDelivery
        ? Math.ceil((now.getTime() - shipment.estimatedDelivery.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      return {
        ...shipment,
        delayDays,
      };
    });

    return NextResponse.json({
      data: shipmentsWithDelay,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching delayed shipments:", error);
    return NextResponse.json(
      { error: "Failed to fetch delayed shipments" },
      { status: 500 }
    );
  }
}
