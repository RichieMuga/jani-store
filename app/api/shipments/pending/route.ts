import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";

// =====================================
// GET /api/shipments/pending - Get shipments waiting for pickup
// =====================================
export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const storeId = searchParams.get("storeId");
    
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = {
      status: "PENDING",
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
        orderBy: { createdAt: "asc" },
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
            take: 3,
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
    console.error("Error fetching pending shipments:", error);
    return NextResponse.json(
      { error: "Failed to fetch pending shipments" },
      { status: 500 }
    );
  }
}

