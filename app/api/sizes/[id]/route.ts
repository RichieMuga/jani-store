import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const updateSizeSchema = z.object({
  sizeId: z.string().min(1).optional(),
  sizeName: z.string().min(1).optional(),
  productType: z.string().optional().nullable(),
});

// GET /api/sizes/[id] - Get single size (Authenticated users)
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const size = await prisma.size.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            products: true,
            productSizeMapping: true,
          },
        },
      },
    });

    if (!size) {
      return NextResponse.json(
        { error: "Size not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: size });
  } catch (error) {
    console.error("Error fetching size:", error);
    return NextResponse.json(
      { error: "Failed to fetch size" },
      { status: 500 }
    );
  }
}

// PATCH /api/sizes/[id] - Update size (ADMIN only)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updateSizeSchema.parse(body);

    // Check if size exists
    const existingSize = await prisma.size.findUnique({
      where: { id: params.id },
    });

    if (!existingSize) {
      return NextResponse.json(
        { error: "Size not found" },
        { status: 404 }
      );
    }

    const size = await prisma.size.update({
      where: { id: params.id },
      data: validated,
    });

    return NextResponse.json({
      message: "Size updated successfully",
      data: size,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating size:", error);
    return NextResponse.json(
      { error: "Failed to update size" },
      { status: 500 }
    );
  }
}

// DELETE /api/sizes/[id] - Delete size (ADMIN only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Check if size exists
    const existingSize = await prisma.size.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            products: true,
            productSizeMapping: true,
          },
        },
      },
    });

    if (!existingSize) {
      return NextResponse.json(
        { error: "Size not found" },
        { status: 404 }
      );
    }

    // Check if size is in use
    if (
      existingSize._count.products > 0 ||
      existingSize._count.productSizeMapping > 0
    ) {
      return NextResponse.json(
        {
          error: "Cannot delete size that is associated with products",
          details: {
            productsCount: existingSize._count.products,
            mappingsCount: existingSize._count.productSizeMapping,
          },
        },
        { status: 409 }
      );
    }

    await prisma.size.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Size deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting size:", error);
    return NextResponse.json(
      { error: "Failed to delete size" },
      { status: 500 }
    );
  }
}

