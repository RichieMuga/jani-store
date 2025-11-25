import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema for updates
const updateBrandSchema = z.object({
  brandId: z.string().min(1, "Brand ID is required").optional(),
  name: z.string().min(1, "Brand name is required").optional(),
  description: z.string().optional().nullable(),
  logo: z.string().url("Invalid logo URL").optional().nullable(),
  slug: z.string().min(1, "Slug is required").optional().nullable(),
});

// GET /api/brands/[id] - Get single brand (Authenticated users only)
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const brand = await prisma.brand.findUnique({
      where: { id: params.id },
      include: {
        products: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    return NextResponse.json({ data: brand });
  } catch (error) {
    console.error("Error fetching brand:", error);
    return NextResponse.json(
      { error: "Failed to fetch brand" },
      { status: 500 }
    );
  }
}

// PATCH /api/brands/[id] - Update brand (ADMIN only)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updateBrandSchema.parse(body);

    // Check if brand exists
    const existingBrand = await prisma.brand.findUnique({
      where: { id: params.id },
    });

    if (!existingBrand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    // Check for duplicate brandId or slug (excluding current brand)
    if (validated.brandId || validated.slug) {
      const duplicate = await prisma.brand.findFirst({
        where: {
          AND: [
            { id: { not: params.id } },
            {
              OR: [
                ...(validated.brandId ? [{ brandId: validated.brandId }] : []),
                ...(validated.slug ? [{ slug: validated.slug }] : []),
              ],
            },
          ],
        },
      });

      if (duplicate) {
        return NextResponse.json(
          { error: "Brand with this ID or slug already exists" },
          { status: 409 }
        );
      }
    }

    const brand = await prisma.brand.update({
      where: { id: params.id },
      data: validated,
    });

    return NextResponse.json({
      message: "Brand updated successfully",
      data: brand,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating brand:", error);
    return NextResponse.json(
      { error: "Failed to update brand" },
      { status: 500 }
    );
  }
}

// DELETE /api/brands/[id] - Delete brand (ADMIN only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Check if brand exists
    const existingBrand = await prisma.brand.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!existingBrand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    // Check if brand has associated products
    if (existingBrand._count.products > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete brand with associated products",
          productsCount: existingBrand._count.products,
        },
        { status: 409 }
      );
    }

    await prisma.brand.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Brand deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting brand:", error);
    return NextResponse.json(
      { error: "Failed to delete brand" },
      { status: 500 }
    );
  }
}
