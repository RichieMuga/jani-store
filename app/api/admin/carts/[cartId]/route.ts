import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";

export async function GET(
  req: NextRequest,
  { params }: { params: { cartId: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN", "MODERATOR"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { cartId } = params;

    const cart = await prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            firstName: true,
            lastName: true,
            phone_number: true,
          },
        },
        cartItems: {
          include: {
            product: {
              include: {
                images: { where: { isCover: true }, take: 1 },
                store: {
                  select: {
                    id: true,
                    storeName: true,
                    location: true,
                  },
                },
                brand: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!cart) {
      return NextResponse.json(
        { error: "Cart not found" },
        { status: 404 }
      );
    }

    // Calculate cart totals
    const subtotal = cart.cartItems.reduce((sum, item) => {
      return sum + Number(item.product.price) * item.quantity;
    }, 0);

    const itemCount = cart.cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    return NextResponse.json({
      data: {
        ...cart,
        summary: {
          itemCount,
          subtotal: subtotal.toFixed(2),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching cart:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/carts/[cartId] - Delete user's cart (ADMIN only)
export async function DELETE_CART_BY_ID(
  req: NextRequest,
  { params }: { params: { cartId: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { cartId } = params;

    const cart = await prisma.cart.findUnique({
      where: { id: cartId },
    });

    if (!cart) {
      return NextResponse.json(
        { error: "Cart not found" },
        { status: 404 }
      );
    }

    // Delete cart and all its items (cascade)
    await prisma.cart.delete({
      where: { id: cartId },
    });

    return NextResponse.json({
      message: "Cart deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting cart:", error);
    return NextResponse.json(
      { error: "Failed to delete cart" },
      { status: 500 }
    );
  }
}

