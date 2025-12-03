// app/api/wishlists/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";

// GET /api/wishlists/[id] - Get single wishlist item by ID
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { id } = params;
    const userId = session.user.id;

    const wishlist = await prisma.wishlist.findUnique({
      where: { id },
      include: {
        product: {
          include: {
            images: {
              orderBy: { createdAt: "asc" },
            },
            store: {
              select: {
                id: true,
                storeName: true,
              },
            },
            category: {
              select: {
                id: true,
                name: true,
              },
            },
            brand: {
              select: {
                id: true,
                name: true,
              },
            },
            productColorMapping: {
              include: {
                color: true,
              },
            },
            productSizeMapping: {
              include: {
                size: true,
              },
            },
          },
        },
      },
    });

    if (!wishlist) {
      return NextResponse.json(
        { error: "Wishlist item not found" },
        { status: 404 }
      );
    }

    // Ensure user can only access their own wishlist items
    if (wishlist.userId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 403 }
      );
    }

    return NextResponse.json({ data: wishlist });
  } catch (error) {
    console.error("Error fetching wishlist item:", error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist item" },
      { status: 500 }
    );
  }
}

// DELETE /api/wishlists/[id] - Remove item from wishlist
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { id } = params;
    const userId = session.user.id;

    // Check if wishlist item exists and belongs to user
    const wishlist = await prisma.wishlist.findUnique({
      where: { id },
    });

    if (!wishlist) {
      return NextResponse.json(
        { error: "Wishlist item not found" },
        { status: 404 }
      );
    }

    if (wishlist.userId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 403 }
      );
    }

    // Delete the wishlist item
    await prisma.wishlist.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Product removed from wishlist successfully",
    });
  } catch (error) {
    console.error("Error deleting wishlist item:", error);
    return NextResponse.json(
      { error: "Failed to remove product from wishlist" },
      { status: 500 }
    );
  }
}
