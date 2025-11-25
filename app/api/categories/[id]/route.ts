import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema for updates (all fields optional for PATCH)
const updateCategorySchema = z.object({
  categoryId: z.string().min(1, "Category ID is required").optional(),
  name: z.string().min(1, "Category name is required").optional(),
  description: z.string().optional().nullable(),
  slug: z.string().optional().nullable(),
  parentCategoryId: z.string().optional().nullable(),
});

// GET /api/categories/[id] - Get single category (Authenticated users only)
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { id } = params;
    const { searchParams } = new URL(req.url);
    const includeProducts = searchParams.get("includeProducts") === "true";
    const includeChildren = searchParams.get("includeChildren") === "true";

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            products: true,
            promoCategories: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
            categoryId: true,
            slug: true,
          },
        },
        ...(includeProducts && {
          products: {
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              productName: true,
              price: true,
              SKU: true,
              stockQuantity: true,
            },
          },
        }),
        ...(includeChildren && {
          children: {
            select: {
              id: true,
              categoryId: true,
              name: true,
              slug: true,
              _count: {
                select: {
                  products: true,
                },
              },
            },
          },
        }),
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: category });
  } catch (error) {
    console.error("Error fetching category:", error);
    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 }
    );
  }
}

// PATCH /api/categories/[id] - Partially update category (ADMIN only)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { id } = params;
    const body = await req.json();
    const validated = updateCategorySchema.parse(body);

    // Check if category exists
    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Check if new categoryId conflicts (if being updated)
    if (validated.categoryId && validated.categoryId !== existing.categoryId) {
      const categoryIdExists = await prisma.category.findUnique({
        where: { categoryId: validated.categoryId },
      });

      if (categoryIdExists) {
        return NextResponse.json(
          { error: "Category ID already exists" },
          { status: 409 }
        );
      }
    }

    // Check if new slug conflicts (if being updated)
    if (validated.slug && validated.slug !== existing.slug) {
      const slugExists = await prisma.category.findUnique({
        where: { slug: validated.slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { error: "Slug already exists" },
          { status: 409 }
        );
      }
    }

    // Verify parent category exists and prevent circular reference
    if (validated.parentCategoryId !== undefined) {
      if (validated.parentCategoryId === id) {
        return NextResponse.json(
          { error: "Category cannot be its own parent" },
          { status: 400 }
        );
      }

      if (validated.parentCategoryId) {
        const parentExists = await prisma.category.findUnique({
          where: { id: validated.parentCategoryId },
        });

        if (!parentExists) {
          return NextResponse.json(
            { error: "Parent category not found" },
            { status: 404 }
          );
        }

        // Check for circular reference (prevent making a descendant a parent)
        const checkCircular = async (parentId: string): Promise<boolean> => {
          if (parentId === id) return true;

          const parent = await prisma.category.findUnique({
            where: { id: parentId },
            select: { parentCategoryId: true },
          });

          if (!parent || !parent.parentCategoryId) return false;
          return checkCircular(parent.parentCategoryId);
        };

        const isCircular = await checkCircular(validated.parentCategoryId);
        if (isCircular) {
          return NextResponse.json(
            { error: "Cannot create circular category reference" },
            { status: 400 }
          );
        }
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: validated,
      include: {
        _count: {
          select: {
            products: true,
            promoCategories: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
            categoryId: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating category:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

// DELETE /api/categories/[id] - Delete category (ADMIN only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { id } = params;

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            products: true,
            children: true,
          },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Check if category has products
    if (category._count.products > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete category with existing products",
          productsCount: category._count.products
        },
        { status: 409 }
      );
    }

    // Check if category has children (subcategories)
    if (category._count.children > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete category with subcategories",
          childrenCount: category._count.children
        },
        { status: 409 }
      );
    }

    await prisma.category.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting category:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
