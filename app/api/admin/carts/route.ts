import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";

export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "MODERATOR"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const userId = searchParams.get("userId");
    const skip = (page - 1) * limit;

    const where: any = {};
    if (userId) {
      where.userId = userId;
    }

    const [carts, total] = await Promise.all([
      prisma.cart.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              firstName: true,
              lastName: true,
            },
          },
          cartItems: {
            include: {
              product: {
                select: {
                  id: true,
                  productName: true,
                  price: true,
                  stockQuantity: true,
                },
              },
            },
          },
          _count: {
            select: {
              cartItems: true,
            },
          },
        },
      }),
      prisma.cart.count({ where }),
    ]);

    // Calculate totals for each cart
    const cartsWithTotals = carts.map((cart) => {
      const subtotal = cart.cartItems.reduce((sum, item) => {
        return sum + Number(item.product.price) * item.quantity;
      }, 0);

      const itemCount = cart.cartItems.reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      return {
        ...cart,
        summary: {
          itemCount,
          subtotal: subtotal.toFixed(2),
        },
      };
    });

    return NextResponse.json({
      data: cartsWithTotals,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching carts:", error);
    return NextResponse.json(
      { error: "Failed to fetch carts" },
      { status: 500 }
    );
  }
}

