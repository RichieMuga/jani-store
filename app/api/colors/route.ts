import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema
const createColorSchema = z.object({
  colorName: z.string().min(1, "Color name is required"),
  colorHex: z.string().min(6, "Color hex is required"),
});

// GET /api/colors - Get all colors (Authenticated users only)
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const [colors, total] = await Promise.all([
      prisma.color.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              products: true,
              productColorMapping: true,
            },
          },
        },
      }),
      prisma.color.count(),
    ]);

    return NextResponse.json({
      data: colors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching colors:", error);
    return NextResponse.json(
      { error: "Failed to fetch color" },
      { status: 500 }
    );
  }
}

// POST /api/colors - Create new color (ADMIN only)
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = createColorSchema.parse(body);

    const color = await prisma.color.create({
      data: validated,
    });

    return NextResponse.json(
      { message: "Color created successfully", data: color },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error creating color:", error);
    return NextResponse.json(
      { error: "Failed to create color" },
      { status: 500 }
    );
  }
}
