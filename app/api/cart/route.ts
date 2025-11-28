import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// =====================================
// VALIDATION SCHEMAS
// =====================================

const addToCartSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});

// =====================================
// USER CART ENDPOINTS
// =====================================

// GET /api/cart - Get user's cart with items
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const userId = session.user.id;

    // Get or create cart for user
    let cart = await prisma.cart.findFirst({
      where: { userId },
      include: {
        cartItems: {
          include: {
            product: {
              include: {
                images: {
                  where: { isCover: true },
                  take: 1,
                },
                store: {
                  select: {
                    id: true,
                    storeName: true,
                  },
                },
                brand: {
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

    // Create cart if it doesn't exist
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          cartItems: {
            include: {
              product: {
                include: {
                  images: {
                    where: { isCover: true },
                    take: 1,
                  },
                  store: {
                    select: {
                      id: true,
                      storeName: true,
                    },
                  },
                  brand: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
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

// POST /api/cart - Add item to cart
export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = addToCartSchema.parse(body);
    const userId = session.user.id;

    // Check if product exists and has sufficient stock
    const product = await prisma.product.findUnique({
      where: { id: validated.productId },
      select: {
        id: true,
        productName: true,
        stockQuantity: true,
        price: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    if (product.stockQuantity < validated.quantity) {
      return NextResponse.json(
        {
          error: "Insufficient stock",
          available: product.stockQuantity,
        },
        { status: 400 }
      );
    }

    // Get or create cart
    let cart = await prisma.cart.findFirst({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    // Check if item already exists in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: validated.productId,
        },
      },
    });

    let cartItem;

    if (existingItem) {
      // Update quantity if item exists
      const newQuantity = existingItem.quantity + validated.quantity;

      if (product.stockQuantity < newQuantity) {
        return NextResponse.json(
          {
            error: "Cannot add more items. Insufficient stock",
            available: product.stockQuantity,
            currentInCart: existingItem.quantity,
          },
          { status: 400 }
        );
      }

      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
        include: {
          product: {
            include: {
              images: { where: { isCover: true }, take: 1 },
              store: { select: { id: true, storeName: true } },
            },
          },
        },
      });
    } else {
      // Create new cart item
      cartItem = await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: validated.productId,
          quantity: validated.quantity,
        },
        include: {
          product: {
            include: {
              images: { where: { isCover: true }, take: 1 },
              store: { select: { id: true, storeName: true } },
            },
          },
        },
      });
    }

    return NextResponse.json(
      {
        message: "Item added to cart successfully",
        data: cartItem,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error adding to cart:", error);
    return NextResponse.json(
      { error: "Failed to add item to cart" },
      { status: 500 }
    );
  }
}

// DELETE /api/cart - Clear entire cart
export async function DELETE(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const userId = session.user.id;

    const cart = await prisma.cart.findFirst({
      where: { userId },
    });

    if (!cart) {
      return NextResponse.json(
        { error: "Cart not found" },
        { status: 404 }
      );
    }

    // Delete all cart items
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return NextResponse.json({
      message: "Cart cleared successfully",
    });
  } catch (error) {
    console.error("Error clearing cart:", error);
    return NextResponse.json(
      { error: "Failed to clear cart" },
      { status: 500 }
    );
  }
}
