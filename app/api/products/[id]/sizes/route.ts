import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const addSizeSchema = z.object({
  sizeId: z.string().min(1, "Color ID is required"),
  unitsAvailable: z.number().int().min(0).default(0),
});

const updateSizeSchema = z.object({
  unitsAvailable: z.number().int().min(0),
});

/**
 * GET /api/products/[id]/sizes
 * Get all sizes for a product
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const sizes = await prisma.productSizeMapping.findMany({
      where: { productId: params.id },
      include: {
        size: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: sizes,
    });
  } catch (error) {
    console.error("Error fetching product sizes:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch product sizes" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products/[id]/sizes
 * Add a size to a product
 * 
 * Body: {
 *   sizeId: string,
 *   unitsAvailable?: number (default: 0)
 * }
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = addSizeSchema.parse(body);

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: params.id },
    });

    if (!product) {
    return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Verify size exists
    const size = await prisma.size.findUnique({
      where: { id: validated.sizeId },
    });

    if (!size) {
      return NextResponse.json(
        { success: false, error: "Size not found" },
        { status: 404 }
      );
    }

    // Create size mapping
    const sizeMapping = await prisma.productSizeMapping.create({
      data: {
        productId: params.id,
        sizeId: validated.sizeId,
        unitsAvailable: validated.unitsAvailable,
      },
      include: {
        size: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Color added to product successfully",
        data: sizeMapping,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 }
      );
    }

    // Handle unique constraint violation
    if ((error as any).code === "P2002") {
      return NextResponse.json(
        { success: false, error: "This size is already added to the product" },
        { status: 409 }
      );
    }

    console.error("Error adding size to product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add size to product" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/products/[id]/sizes?sizeId=xxx
 * Update size availability for a product
 * 
 * Query Parameters:
 * - sizeId: string (size ID)
 * 
 * Body: {
 *   unitsAvailable: number
 * }
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const sizeId = searchParams.get("sizeId");

    if (!sizeId) {
      return NextResponse.json(
        { success: false, error: "Size ID is required" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const validated = updateSizeSchema.parse(body);

    // Update size mapping
    const sizeMapping = await prisma.productSizeMapping.update({
      where: {
        productId_sizeId: {
          productId: params.id,
          sizeId,
        },
      },
      data: validated,
      include: {
        size: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Size availability updated successfully",
      data: sizeMapping,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 }
      );
    }

    console.error("Error updating size:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update size" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products/[id]/sizes?sizeId=xxx
 * Remove a size from a product
 * 
 * Query Parameters:
 * - sizeId: string (size ID)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const sizeId = searchParams.get("sizeId");

    if (!sizeId) {
      return NextResponse.json(
        { success: false, error: "Size ID is required" },
        { status: 400 }
      );
    }

    await prisma.productSizeMapping.delete({
      where: {
        productId_sizeId: {
          productId: params.id,
          sizeId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Color removed from product successfully",
    });
  } catch (error) {
    console.error("Error removing size:", error);
    return NextResponse.json(
      { success: false, error: "Failed to remove size" },
      { status: 500 }
    );
  }
}
