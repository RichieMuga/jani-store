import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { cartId: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { cartId } = params;
    const body = await req.json();
    const validated = updateCartItemSchema.parse(body);
    const userId = session.user.id;

    // Verify cart item belongs to user
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartId },
      include: {
        cart: true,
        product: {
          select: {
            id: true,
            productName: true,
            stockQuantity: true,
          },
        },
      },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    // Check stock availability
    if (cartItem.product.stockQuantity < validated.quantity) {
      return NextResponse.json(
        {
          error: "Insufficient stock",
          available: cartItem.product.stockQuantity,
        },
        { status: 400 }
      );
    }

    // Update cart item
    const updatedItem = await prisma.cartItem.update({
      where: { id: cartId },
      data: { quantity: validated.quantity },
      include: {
        product: {
          include: {
            images: { where: { isCover: true }, take: 1 },
            store: { select: { id: true, storeName: true } },
          },
        },
      },
    });

    return NextResponse.json({
      message: "Cart item updated successfully",
      data: updatedItem,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating cart item:", error);
    return NextResponse.json(
      { error: "Failed to update cart item" },
      { status: 500 }
    );
  }
}

// DELETE /api/cart/[itemId] - Remove item from cart
export async function DELETE(
  req: NextRequest,
  { params }: { params: { cartId: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { cartId } = params;
    const userId = session.user.id;

    // Verify cart item belongs to user
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartId },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    // Delete cart item
    await prisma.cartItem.delete({
      where: { id: cartId },
    });

    return NextResponse.json({
      message: "Item removed from cart successfully",
    });
  } catch (error) {
    console.error("Error removing cart item:", error);
    return NextResponse.json(
      { error: "Failed to remove cart item" },
      { status: 500 }
    );
  }
}

