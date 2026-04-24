import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { PromoType, PromoStatus } from "@prisma/client";

const createSellerPromoSchema = z
  .object({
    promoCode: z
      .string()
      .min(3, "Promo code must be at least 3 characters")
      .toUpperCase(),
    promoName: z.string().min(1, "Promo name is required"),
    description: z.string().optional().nullable(),
    promoType: z.nativeEnum(PromoType),
    discountValue: z.number().positive("Discount value must be positive"),
    minimumPurchase: z.number().min(0).default(0),
    maxDiscountAmount: z.number().positive().optional().nullable(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    usageLimit: z.number().int().positive().optional().nullable(),
    perUserLimit: z.number().int().positive().default(1),
    productIds: z.array(z.string()).optional(),
    categoryIds: z.array(z.string()).optional(),
  })
  .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
    message: "End date must be after start date",
    path: ["endDate"],
  });

// GET /api/promos/seller
export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["SELLER", "ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(100, parseInt(searchParams.get("limit") ?? "10"));
    const skip = (page - 1) * limit;

    const rawStatus = searchParams.get("status") as PromoStatus | null;
    const status =
      rawStatus && Object.values(PromoStatus).includes(rawStatus)
        ? rawStatus
        : null;

    const rawPromoType = searchParams.get("promoType") as PromoType | null;
    const promoType =
      rawPromoType && Object.values(PromoType).includes(rawPromoType)
        ? rawPromoType
        : null;

    const active = searchParams.get("active");

    const storeFilter: Record<string, unknown> = { storeId: store.id };

    if (status) storeFilter.status = status;
    if (promoType) storeFilter.promoType = promoType;

    if (active === "true") {
      const now = new Date();
      storeFilter.status = PromoStatus.ACTIVE;
      storeFilter.startDate = { lte: now };
      storeFilter.endDate = { gte: now };
    }

    const [promos, total] = await Promise.all([
      prisma.promo.findMany({
        where: storeFilter,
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
      prisma.promo.count({ where: storeFilter }),
    ]);

    return NextResponse.json({
      data: promos,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/promos/seller error:", error);
    return NextResponse.json(
      { error: "Failed to fetch promos" },
      { status: 500 },
    );
  }
}

// POST /api/promos/seller
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["SELLER", "ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const store = await prisma.store.findUnique({
    where: { userId: authCheck.user.id },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validated = createSellerPromoSchema.parse(body);

    // Check for duplicate promo code
    const existing = await prisma.promo.findUnique({
      where: { promoCode: validated.promoCode },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Promo code already exists" },
        { status: 409 },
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

    const promo = await prisma.promo.create({
      data: {
        ...promoData,
        storeId: store.id,
        status,
        startDate,
        endDate,
        promoProducts: productIds?.length
          ? { create: productIds.map((productId) => ({ productId })) }
          : undefined,
        promoCategories: categoryIds?.length
          ? { create: categoryIds.map((categoryId) => ({ categoryId })) }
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
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    console.error("POST /api/promos/seller error:", error);
    return NextResponse.json(
      { error: "Failed to create promo" },
      { status: 500 },
    );
  }
}
