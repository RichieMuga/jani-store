import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema
const createSizeSchema = z.object({
  sizeName: z.string().min(1, "Size name is required"),
  productType: z.string().optional().nullable(),
});

// GET /api/sizes - Get all sizes (Authenticated users only)
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const productType = searchParams.get("productType");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where = productType ? { productType } : {};

    const [sizes, total] = await Promise.all([
      prisma.size.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              products: true,
              productSizeMapping: true,
            },
          },
        },
      }),
      prisma.size.count({ where }),
    ]);

    return NextResponse.json({
      data: sizes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching sizes:", error);
    return NextResponse.json(
      { error: "Failed to fetch sizes" },
      { status: 500 }
    );
  }
}

// POST /api/sizes - Create new size (ADMIN only)
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = createSizeSchema.parse(body);

    const size = await prisma.size.create({
      data: validated,
    });

    return NextResponse.json(
      { message: "Size created successfully", data: size },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error creating size:", error);
    return NextResponse.json(
      { error: "Failed to create size" },
      { status: 500 }
    );
  }
}
