import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const updateColorSchema = z.object({
  colorId: z.string().min(1).optional(),
  colorHex: z.string().min(6).optional(),
  colorName: z.string().min(1).optional(),
});

// GET /api/colors/[id] - Get single color (Authenticated users)
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const color = await prisma.color.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            products: true,
            productColorMapping: true,
          },
        },
      },
    });

    if (!color) {
      return NextResponse.json(
        { error: "Color not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: color });
  } catch (error) {
    console.error("Error fetching color:", error);
    return NextResponse.json(
      { error: "Failed to fetch color" },
      { status: 500 }
    );
  }
}

// PATCH /api/colors/[id] - Update color (ADMIN only)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updateColorSchema.parse(body);

    // Check if color exists
    const existingColor = await prisma.color.findUnique({
      where: { id: params.id },
    });

    if (!existingColor) {
      return NextResponse.json(
        { error: "Color not found" },
        { status: 404 }
      );
    }

    const color = await prisma.color.update({
      where: { id: params.id },
      data: validated,
    });

    return NextResponse.json({
      message: "Color updated successfully",
      data: color,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating color:", error);
    return NextResponse.json(
      { error: "Failed to update color" },
      { status: 500 }
    );
  }
}

// DELETE /api/colors/[id] - Delete color (ADMIN only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Check if color exists
    const existingColor = await prisma.color.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            products: true,
            productColorMapping: true,
          },
        },
      },
    });

    if (!existingColor) {
      return NextResponse.json(
        { error: "Color not found" },
        { status: 404 }
      );
    }

    // Check if color is in use
    if (
      existingColor._count.products > 0 ||
      existingColor._count.productColorMapping > 0
    ) {
      return NextResponse.json(
        {
          error: "Cannot delete color that is associated with products",
          details: {
            productsCount: existingColor._count.products,
            mappingsCount: existingColor._count.productColorMapping,
          },
        },
        { status: 409 }
      );
    }

    await prisma.color.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Color deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting color:", error);
    return NextResponse.json(
      { error: "Failed to delete color" },
      { status: 500 }
    );
  }
}

