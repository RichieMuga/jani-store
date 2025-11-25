import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const addColorSchema = z.object({
  colorId: z.string().min(1, "Color ID is required"),
  unitsAvailable: z.number().int().min(0).default(0),
});

const updateColorSchema = z.object({
  unitsAvailable: z.number().int().min(0),
});

/**
 * GET /api/products/[id]/colors
 * Get all colors for a product
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const colors = await prisma.productColorMapping.findMany({
      where: { productId: params.id },
      include: {
        color: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: colors,
    });
  } catch (error) {
    console.error("Error fetching product colors:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch product colors" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products/[id]/colors
 * Add a color to a product
 * 
 * Body: {
 *   colorId: string,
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
    const validated = addColorSchema.parse(body);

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

    // Verify color exists
    const color = await prisma.color.findUnique({
      where: { id: validated.colorId },
    });

    if (!color) {
      return NextResponse.json(
        { success: false, error: "Color not found" },
        { status: 404 }
      );
    }

    // Create color mapping
    const colorMapping = await prisma.productColorMapping.create({
      data: {
        productId: params.id,
        colorId: validated.colorId,
        unitsAvailable: validated.unitsAvailable,
      },
      include: {
        color: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Color added to product successfully",
        data: colorMapping,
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
        { success: false, error: "This color is already added to the product" },
        { status: 409 }
      );
    }

    console.error("Error adding color to product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add color to product" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/products/[id]/colors?colorId=xxx
 * Update color availability for a product
 * 
 * Query Parameters:
 * - colorId: string (color ID)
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
    const colorId = searchParams.get("colorId");

    if (!colorId) {
      return NextResponse.json(
        { success: false, error: "Color ID is required" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const validated = updateColorSchema.parse(body);

    // Update color mapping
    const colorMapping = await prisma.productColorMapping.update({
      where: {
        productId_colorId: {
          productId: params.id,
          colorId,
        },
      },
      data: validated,
      include: {
        color: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Color availability updated successfully",
      data: colorMapping,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 }
      );
    }

    console.error("Error updating color:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update color" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products/[id]/colors?colorId=xxx
 * Remove a color from a product
 * 
 * Query Parameters:
 * - colorId: string (color ID)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const colorId = searchParams.get("colorId");

    if (!colorId) {
      return NextResponse.json(
        { success: false, error: "Color ID is required" },
        { status: 400 }
      );
    }

    await prisma.productColorMapping.delete({
      where: {
        productId_colorId: {
          productId: params.id,
          colorId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Color removed from product successfully",
    });
  } catch (error) {
    console.error("Error removing color:", error);
    return NextResponse.json(
      { success: false, error: "Failed to remove color" },
      { status: 500 }
    );
  }
}
