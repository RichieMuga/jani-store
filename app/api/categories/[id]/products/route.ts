import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";

// GET /api/categories/[id]/products - Get products in a category
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { id } = params;
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const includeSubcategories = searchParams.get("includeSubcategories") === "true";
    const skip = (page - 1) * limit;

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Build where clause
    let categoryIds = [id];

    if (includeSubcategories) {
      // Get all subcategories recursively
      const getSubcategories = async (parentId: string): Promise<string[]> => {
        const children = await prisma.category.findMany({
          where: { parentCategoryId: parentId },
          select: { id: true },
        });

        let ids = children.map((c: { id: string }) => c.id);

        for (const child of children) {
          const subIds = await getSubcategories(child.id);
          ids = [...ids, ...subIds];
        }

        return ids;
      };

      const subcategoryIds = await getSubcategories(id);
      categoryIds = [...categoryIds, ...subcategoryIds];
    }

    const where = {
      categoryId: { in: categoryIds },
    };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        select: {
          id: true,
          productName: true,
          price: true,
          SKU: true,
          stockQuantity: true,
          isDigital: true,
          createdAt: true,
          images: {
            take: 1,
            select: {
              id: true,
              imageUrl: true,
              caption: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          brand: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      data: products,
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching category products:", error);
    return NextResponse.json(
      { error: "Failed to fetch category products" },
      { status: 500 }
    );
  }
}
