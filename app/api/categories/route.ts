import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema (removed categoryId since it's auto-generated)
const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional().nullable(),
  slug: z.string().optional().nullable(),
  parentCategoryId: z.string().optional().nullable(),
});

// GET /api/categories - Get all categories (Authenticated users only)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    // If slug is provided, do direct lookup (scalable)
    if (slug) {
      const category = await prisma.category.findUnique({
        where: { slug },
        include: {
          _count: {
            select: {
              products: true,
              promoCategories: true,
            },
          },
        },
      });

      if (!category) {
        return NextResponse.json(
          { data: null, error: "Category not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        data: [category], // Return as array for consistent frontend handling
        pagination: null, // No pagination needed for single record
      });
    }

    // Otherwise, proceed with list/search logic
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search");
    const parentCategoryId = searchParams.get("parentCategoryId");
    const includeChildren = searchParams.get("includeChildren") === "true";
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (parentCategoryId !== null) {
      where.parentCategoryId = parentCategoryId || null;
    }

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              products: true,
              promoCategories: true,
            },
          },
          ...(includeChildren && {
            children: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          }),
        },
      }),
      prisma.category.count({ where }),
    ]);

    return NextResponse.json({
      data: categories,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create new category (ADMIN only)
// Supports creating nested categories by passing parentCategoryId
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = createCategorySchema.parse(body);

    // Check if slug already exists (if provided)
    if (validated.slug) {
      const existingSlug = await prisma.category.findUnique({
        where: { slug: validated.slug },
      });

      if (existingSlug) {
        return NextResponse.json(
          { error: "Slug already exists" },
          { status: 409 }
        );
      }
    }

    // Verify parent category exists (if provided) - enables nested categories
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
    }

    const category = await prisma.category.create({
      data: validated,
      include: {
        _count: {
          select: {
            products: true,
            promoCategories: true,
          },
        },
        parent: validated.parentCategoryId ? {
          select: {
            id: true,
            name: true,
          },
        } : undefined,
      },
    });

    return NextResponse.json(
      { message: "Category created successfully", data: category },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
