import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";

// GET /api/categories/tree - Get category hierarchy tree (Authenticated users only)
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const includeProductCounts = searchParams.get("includeProductCounts") === "true";

    // Get all categories
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        ...(includeProductCounts && {
          _count: {
            select: {
              products: true,
            },
          },
        }),
      },
    });

    // Build tree structure
    type CategoryWithChildren = typeof categories[0] & { children: CategoryWithChildren[] };
    const categoryMap = new Map<string, CategoryWithChildren>();
    const tree: CategoryWithChildren[] = [];

    // First pass: create map
    categories.forEach((cat: typeof categories[0]) => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // Second pass: build tree
    categories.forEach((cat: typeof categories[0]) => {
      const node = categoryMap.get(cat.id);
      if (!node) return;
      
      if (cat.parentCategoryId) {
        const parent = categoryMap.get(cat.parentCategoryId);
        if (parent) {
          parent.children.push(node);
        } else {
          // Parent not found, treat as root
          tree.push(node);
        }
      } else {
        tree.push(node);
      }
    });

    return NextResponse.json({ data: tree });
  } catch (error) {
    console.error("Error fetching category tree:", error);
    return NextResponse.json(
      { error: "Failed to fetch category tree" },
      { status: 500 }
    );
  }
}

