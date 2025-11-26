import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { deleteFromR2 } from "@/lib/backend/r2-client";
import { z } from "zod";

// Validation schema for updating products
const updateProductSchema = z.object({
  productName: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  categoryId: z.string().min(1).optional(),
  description: z.string().optional(),
  isDigital: z.boolean().optional(),
  SKU: z.string().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  brandId: z.string().optional().nullable(),
});

/**
 * GET /api/products/[id]
 * Get a single product by ID with full details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        store: {
          select: {
            id: true,
            storeName: true,
            location: true,
            contactInfo: true,
            description: true,
          },
        },
        category: {
          select: {
            id: true,
            categoryId: true,
            name: true,
            slug: true,
            description: true,
            parent: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        brand: {
          select: {
            id: true,
            brandId: true,
            name: true,
            logo: true,
            description: true,
          },
        },
        images: {
          orderBy: { orderIndex: "asc" },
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
        productFeatureMapping: true,
        _count: {
          select: {
            orderItems: true,
            cartItems: true,
            wishlist: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/products/[id]
 * Update an existing product (excluding images)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updateProductSchema.parse(body);

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Update product
    const product = await prisma.product.update({
      where: { id: params.id },
      data: validated,
      include: {
        images: true,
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
      },
    });

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 }
      );
    }

    console.error("Error updating product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products/[id]
 * Delete a product and all its images
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Get product with images
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Delete images from R2
    for (const image of product.images) {
      try {
        const key = image.imageUrl.replace(`${process.env.R2_PUBLIC_URL}/`, "");
        await deleteFromR2(key);
      } catch (error) {
        console.error("Error deleting image from R2:", error);
        // Continue even if image deletion fails
      }
    }

    // Delete product (cascade will delete images from DB)
    await prisma.product.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
