import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema
const createStoreSchema = z.object({
  storeName: z.string().min(1, "Store name is required"),
  location: z.string().optional().nullable(),
  contactInfo: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

// GET /api/stores - Get all stores for a specific user
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: any = {};

    // Auto-filter by logged-in user (unless admin or explicit userId)
    const isAdmin = session.user.role === "ADMIN";
    if (!isAdmin && !userId) {
      where.userId = session.user.id;  // Force filter to current user
    } else if (userId) {
      // If userId provided, allow it (for admin use)
      where.userId = userId;
    }

    // Search by store name or location
    if (search) {
      where.OR = [
        { storeName: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
      ];
    }

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true, firstName: true, lastName: true },
          },
          _count: { select: { products: true, promos: true } },
        },
      }),
      prisma.store.count({ where }),
    ]);

    return NextResponse.json({
       stores,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching stores:", error);
    return NextResponse.json({ error: "Failed to fetch stores" }, { status: 500 });
  }
}

// POST /api/stores - Create new store (Authenticated sellers only)
export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = createStoreSchema.parse(body);

    // Check if user is a seller, admin, or moderator
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    const allowedRoles = ["SELLER", "ADMIN", "MODERATOR"];
    if (!user || !allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { error: "Only sellers, admins, and moderators can create stores" },
        { status: 403 }
      );
    }

    const store = await prisma.store.create({
      data: {
        ...validated,
        userId: session.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Store created successfully", data: store },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error creating store:", error);
    return NextResponse.json(
      { error: "Failed to create store" },
      { status: 500 }
    );
  }
}
