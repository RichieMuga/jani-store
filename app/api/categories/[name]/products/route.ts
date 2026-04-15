import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";

// GET /api/categories/[name]/products - Get products in a category by name (with optional search)
export async function GET(
  req: NextRequest,
  { params }: { params: { name: string } },
) {
  try {
    const resolvedParams = await Promise.resolve(params);
    const { name: encodedName } = resolvedParams;
    const name = decodeURIComponent(encodedName);
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const includeSubcategories =
      searchParams.get("includeSubcategories") === "true";

    // NEW: Search query parameter
    const searchQuery =
      searchParams.get("q") || searchParams.get("search") || "";

    const skip = (page - 1) * limit;

    // Find category by name (case-insensitive)
    const category = await prisma.category.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found", searchedName: name },
        { status: 404 },
      );
    }

    // Build category IDs list (for subcategories)
    let categoryIds = [category.id];

    if (includeSubcategories) {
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

      const subcategoryIds = await getSubcategories(category.id);
      categoryIds = [...categoryIds, ...subcategoryIds];
    }

    // Build base where clause
    const where: any = {
      categoryId: { in: categoryIds },
    };

    // NEW: Add search filter if query provided
    if (searchQuery.trim()) {
      where.OR = [
        {
          productName: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
        {
          SKU: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
        // Search by brand name
        {
          brand: {
            name: {
              contains: searchQuery,
              mode: "insensitive",
            },
          },
        },
      ];
    }

    // FIXED: Get all valid store IDs first, then filter products
    const validStoreIds = await prisma.store.findMany({
      where: { deletedAt: null },
      select: { id: true },
    });
    const storeIdList = validStoreIds.map((s) => s.id);

    // Add store filter to where clause
    where.storeId = { in: storeIdList };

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
          lowStockThreshold: true,
          isDigital: true,
          createdAt: true,
          description: true,
          store: {
            select: {
              id: true,
              storeName: true,
              location: true,
            },
          },
          images: {
            select: {
              id: true,
              imageUrl: true,
              caption: true,
              isCover: true,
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
              logo: true,
            },
          },
          productColorMapping: {
            select: {
              id: true,
              unitsAvailable: true,
              color: {
                select: {
                  id: true,
                  colorName: true,
                  colorHex: true,
                },
              },
            },
          },
          productSizeMapping: {
            select: {
              id: true,
              unitsAvailable: true,
              size: {
                select: {
                  id: true,
                  sizeName: true,
                  productType: true,
                },
              },
            },
          },
          productFeatureMapping: {
            select: {
              id: true,
              featureName: true,
              featureValue: true,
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
        description: category.description,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      // Include search info in response
      search: searchQuery
        ? {
          query: searchQuery,
          resultsCount: products.length,
        }
        : null,
    });
  } catch (error) {
    console.error("Error fetching category products:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch category products",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
