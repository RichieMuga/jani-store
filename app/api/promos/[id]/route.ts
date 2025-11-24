import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { PromoType } from "@prisma/client";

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

// GET /api/promos/[id] - Get specific promo
export async function GETById(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const promo = await prisma.promo.findUnique({
      where: { id: params.id },
      include: {
        store: {
          select: {
            id: true,
            storeName: true,
            location: true,
          },
        },
        promoProducts: {
          include: {
            product: {
              select: {
                id: true,
                productName: true,
                price: true,
                images: {
                  where: { isCover: true },
                  take: 1,
                },
              },
            },
          },
        },
        promoCategories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        _count: {
          select: {
            orders: true,
            userUsage: true,
          },
        },
      },
    });

    if (!promo) {
      return NextResponse.json(
        { error: "Promo not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: promo });
  } catch (error) {
    console.error("Error fetching promo:", error);
    return NextResponse.json(
      { error: "Failed to fetch promo" },
      { status: 500 }
    );
  }
}

// PATCH /api/promos/[id] - Update promo
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const promo = await prisma.promo.findUnique({
      where: { id: params.id },
      include: { store: true },
    });

    if (!promo) {
      return NextResponse.json(
        { error: "Promo not found" },
        { status: 404 }
      );
    }

    // Check permissions
    if (
      session.user.role !== "ADMIN" &&
      promo.store?.userId !== session.user.id
    ) {
      return NextResponse.json(
        { error: "You can only update your own store's promos" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const updateSchema = createPromoSchema.partial();
    const validated = updateSchema.parse(body);

    const { productIds, categoryIds, ...updateData } = validated;

    // Update promo
    const updated = await prisma.promo.update({
      where: { id: params.id },
      data: {
        ...updateData,
        startDate: validated.startDate
          ? new Date(validated.startDate)
          : undefined,
        endDate: validated.endDate ? new Date(validated.endDate) : undefined,
      },
      include: {
        promoProducts: true,
        promoCategories: true,
        store: true,
      },
    });

    // Update product associations if provided
    if (productIds !== undefined) {
      await prisma.promoProduct.deleteMany({
        where: { promoId: params.id },
      });

      if (productIds.length > 0) {
        await prisma.promoProduct.createMany({
          data: productIds.map((productId) => ({
            promoId: params.id,
            productId,
          })),
        });
      }
    }

    // Update category associations if provided
    if (categoryIds !== undefined) {
      await prisma.promoCategory.deleteMany({
        where: { promoId: params.id },
      });

      if (categoryIds.length > 0) {
        await prisma.promoCategory.createMany({
          data: categoryIds.map((categoryId) => ({
            promoId: params.id,
            categoryId,
          })),
        });
      }
    }

    return NextResponse.json({
      message: "Promo updated successfully",
      data: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating promo:", error);
    return NextResponse.json(
      { error: "Failed to update promo" },
      { status: 500 }
    );
  }
}

// DELETE /api/promos/[id] - Delete promo
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const promo = await prisma.promo.findUnique({
      where: { id: params.id },
      include: { store: true },
    });

    if (!promo) {
      return NextResponse.json(
        { error: "Promo not found" },
        { status: 404 }
      );
    }

    // Check permissions
    if (
      session.user.role !== "ADMIN" &&
      promo.store?.userId !== session.user.id
    ) {
      return NextResponse.json(
        { error: "You can only delete your own store's promos" },
        { status: 403 }
      );
    }

    await prisma.promo.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Promo deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting promo:", error);
    return NextResponse.json(
      { error: "Failed to delete promo" },
      { status: 500 }
    );
  }
}

