import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { PromoType, PromoStatus } from "@prisma/client";

// Validation schema
const createPromoSchema = z.object({
  promoCode: z.string().min(3, "Promo code must be at least 3 characters").toUpperCase(),
  promoName: z.string().min(1, "Promo name is required"),
  description: z.string().optional().nullable(),
  promoType: z.enum(PromoType),
  discountValue: z.number().positive("Discount value must be positive"),
  minimumPurchase: z.number().min(0).default(0),
  maxDiscountAmount: z.number().positive().optional().nullable(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  usageLimit: z.number().int().positive().optional().nullable(),
  perUserLimit: z.number().int().positive().default(1),
  storeId: z.string().optional().nullable(),
  productIds: z.array(z.string()).optional(),
  categoryIds: z.array(z.string()).optional(),
}).refine(
  (data) => new Date(data.endDate) > new Date(data.startDate),
  { message: "End date must be after start date", path: ["endDate"] }
);

// GET /api/promos - Get all promos with filters
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") as PromoStatus | null;
    const storeId = searchParams.get("storeId");
    const promoType = searchParams.get("promoType") as PromoType | null;
    const active = searchParams.get("active"); // "true" for currently active promos
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) where.status = status;
    if (storeId) where.storeId = storeId;
    if (promoType) where.promoType = promoType;

    // Filter for currently active promos
    if (active === "true") {
      const now = new Date();
      where.status = PromoStatus.ACTIVE;
      where.startDate = { lte: now };
      where.endDate = { gte: now };
    }

    const [promos, total] = await Promise.all([
      prisma.promo.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          store: {
            select: {
              id: true,
              storeName: true,
            },
          },
          _count: {
            select: {
              promoProducts: true,
              promoCategories: true,
              orders: true,
              userUsage: true,
            },
          },
        },
      }),
      prisma.promo.count({ where }),
    ]);

    return NextResponse.json({
      data: promos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching promos:", error);
    return NextResponse.json(
      { error: "Failed to fetch promos" },
      { status: 500 }
    );
  }
}

// POST /api/promos - Create new promo (ADMIN or SELLER for own store)
export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = createPromoSchema.parse(body);

    // Check if user is admin or owns the store
    if (validated.storeId) {
      const store = await prisma.store.findUnique({
        where: { id: validated.storeId },
      });

      if (!store) {
        return NextResponse.json(
          { error: "Store not found" },
          { status: 404 }
        );
      }

      if (session.user.role !== "ADMIN" && store.userId !== session.user.id) {
        return NextResponse.json(
          { error: "You can only create promos for your own store" },
          { status: 403 }
        );
      }
    } else if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only admins can create global promos" },
        { status: 403 }
      );
    }

    // Check if promo code already exists
    const existing = await prisma.promo.findUnique({
      where: { promoCode: validated.promoCode },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Promo code already exists" },
        { status: 409 }
      );
    }

    // Determine initial status based on dates
    const now = new Date();
    const startDate = new Date(validated.startDate);
    const endDate = new Date(validated.endDate);

    let status: PromoStatus = PromoStatus.SCHEDULED;
    if (startDate <= now && endDate >= now) {
      status = PromoStatus.ACTIVE;
    } else if (endDate < now) {
      status = PromoStatus.EXPIRED;
    }

    const { productIds, categoryIds, ...promoData } = validated;

    // Create promo with associations
    const promo = await prisma.promo.create({
      data: {
        ...promoData,
        status,
        startDate: new Date(validated.startDate),
        endDate: new Date(validated.endDate),
        promoProducts: productIds?.length
          ? {
            create: productIds.map((productId) => ({ productId })),
          }
          : undefined,
        promoCategories: categoryIds?.length
          ? {
            create: categoryIds.map((categoryId) => ({ categoryId })),
          }
          : undefined,
      },
      include: {
        promoProducts: true,
        promoCategories: true,
        store: true,
      },
    });

    return NextResponse.json(
      { message: "Promo created successfully", data: promo },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error creating promo:", error);
    return NextResponse.json(
      { error: "Failed to create promo" },
      { status: 500 }
    );
  }
}
