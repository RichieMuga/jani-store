import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema
const createBrandSchema = z.object({
  brandId: z.string().min(1, "Brand ID is required"),
  name: z.string().min(1, "Brand name is required"),
  description: z.string().optional().nullable(),
  logo: z.string().url("Invalid logo URL").optional().nullable(),
  slug: z.string().min(1, "Slug is required").optional().nullable(),
});

// GET /api/brands - Get all brands (Authenticated users only)
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search");
    const skip = (page - 1) * limit;

    const where = search
      ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { brandId: { contains: search, mode: "insensitive" as const } },
          { slug: { contains: search, mode: "insensitive" as const } },
        ],
      }
      : {};

    const [brands, total] = await Promise.all([
      prisma.brand.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              products: true,
            },
          },
        },
      }),
      prisma.brand.count({ where }),
    ]);

    return NextResponse.json({
      data: brands,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching brands:", error);
    return NextResponse.json(
      { error: "Failed to fetch brands" },
      { status: 500 }
    );
  }
}

// POST /api/brands - Create new brand (ADMIN only)
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = createBrandSchema.parse(body);

    // Check if brandId or slug already exists
    const existingBrand = await prisma.brand.findFirst({
      where: {
        OR: [
          { brandId: validated.brandId },
          ...(validated.slug ? [{ slug: validated.slug }] : []),
        ],
      },
    });

    if (existingBrand) {
      return NextResponse.json(
        { error: "Brand with this ID or slug already exists" },
        { status: 409 }
      );
    }

    const brand = await prisma.brand.create({
      data: validated,
    });

    return NextResponse.json(
      { message: "Brand created successfully", data: brand },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error creating brand:", error);
    return NextResponse.json(
      { error: "Failed to create brand" },
      { status: 500 }
    );
  }
}
