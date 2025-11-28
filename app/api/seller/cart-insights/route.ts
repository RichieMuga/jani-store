import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";

// GET /api/seller/cart-insights - Get cart insights for seller's products
export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["SELLER", "ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const session = authCheck as any;
    const userId = session.user.id;

    // Get seller's store
    const store = await prisma.store.findFirst({
      where: { userId },
    });

    if (!store) {
      return NextResponse.json(
        { error: "Store not found" },
        { status: 404 }
      );
    }

    // Get cart items containing seller's products
    const cartItems = await prisma.cartItem.findMany({
      where: {
        product: {
          storeId: store.id,
        },
      },
      include: {
        product: {
          select: {
            id: true,
            productName: true,
            price: true,
            stockQuantity: true,
            images: {
              where: { isCover: true },
              take: 1,
            },
          },
        },
        cart: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate insights
    const totalItemsInCarts = cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const potentialRevenue = cartItems.reduce((sum, item) => {
      return sum + Number(item.product.price) * item.quantity;
    }, 0);

    const uniqueUsers = new Set(cartItems.map((item) => item.cart.userId))
      .size;

    // Group by product
    const productInsights = cartItems.reduce((acc: any, item) => {
      const productId = item.product.id;
      if (!acc[productId]) {
        acc[productId] = {
          product: item.product,
          totalQuantity: 0,
          potentialRevenue: 0,
          cartCount: 0,
        };
      }
      acc[productId].totalQuantity += item.quantity;
      acc[productId].potentialRevenue +=
        Number(item.product.price) * item.quantity;
      acc[productId].cartCount += 1;
      return acc;
    }, {});

    return NextResponse.json({
      data: {
        summary: {
          totalItemsInCarts,
          potentialRevenue: potentialRevenue.toFixed(2),
          uniqueUsers,
          productsInCarts: Object.keys(productInsights).length,
        },
        productInsights: Object.values(productInsights),
        recentCartActivity: cartItems.slice(0, 10),
      },
    });
  } catch (error) {
    console.error("Error fetching seller cart insights:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart insights" },
      { status: 500 }
    );
  }
}
