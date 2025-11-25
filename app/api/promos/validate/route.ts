// app/api/promos/validate/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { PromoStatus, PromoType } from "@prisma/client";

const validatePromoSchema = z.object({
  promoCode: z.string(),
  cartTotal: z.number().positive(),
  productIds: z.array(z.string()).optional(),
  categoryIds: z.array(z.string()).optional(),
});

// POST /api/promos/validate - Validate and calculate promo discount
export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const { promoCode, cartTotal, productIds, categoryIds } = validatePromoSchema.parse(body);

    const promo = await prisma.promo.findUnique({
      where: { promoCode: promoCode.toUpperCase() },
      include: {
        promoProducts: true,
        promoCategories: true,
        userUsage: {
          where: { userId: session.user.id },
        },
      },
    });

    if (!promo) {
      return NextResponse.json(
        { valid: false, error: "Invalid promo code" },
        { status: 404 }
      );
    }

    // Check if promo is active
    if (promo.status !== PromoStatus.ACTIVE) {
      return NextResponse.json(
        { valid: false, error: "Promo is not active" },
        { status: 400 }
      );
    }

    // Check date validity
    const now = new Date();
    if (promo.startDate > now || promo.endDate < now) {
      return NextResponse.json(
        { valid: false, error: "Promo has expired or not yet started" },
        { status: 400 }
      );
    }

    // Check minimum purchase
    if (cartTotal < Number(promo.minimumPurchase)) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum purchase of ${promo.minimumPurchase} required`,
        },
        { status: 400 }
      );
    }

    // Check usage limit
    if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
      return NextResponse.json(
        { valid: false, error: "Promo usage limit reached" },
        { status: 400 }
      );
    }

    // Check per-user limit
    const userUsage = promo.userUsage[0];
    if (userUsage && userUsage.usedCount >= promo.perUserLimit) {
      return NextResponse.json(
        { valid: false, error: "You have reached the usage limit for this promo" },
        { status: 400 }
      );
    }

    // Check product/category restrictions
    if (promo.promoProducts.length > 0 && productIds) {
      const validProducts = promo.promoProducts.some((pp: typeof promo.promoProducts[0]) =>
        productIds.includes(pp.productId)
      );
      if (!validProducts) {
        return NextResponse.json(
          { valid: false, error: "Promo not applicable to cart items" },
          { status: 400 }
        );
      }
    }

    if (promo.promoCategories.length > 0 && categoryIds) {
      const validCategories = promo.promoCategories.some((pc: typeof promo.promoProducts[0]) =>
        categoryIds.includes(pc.categoryId)
      );
      if (!validCategories) {
        return NextResponse.json(
          { valid: false, error: "Promo not applicable to cart categories" },
          { status: 400 }
        );
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (promo.promoType === PromoType.PERCENTAGE) {
      discountAmount = (cartTotal * Number(promo.discountValue)) / 100;
      if (promo.maxDiscountAmount) {
        discountAmount = Math.min(discountAmount, Number(promo.maxDiscountAmount));
      }
    } else if (promo.promoType === PromoType.FIXED_AMOUNT) {
      discountAmount = Number(promo.discountValue);
    } else if (promo.promoType === PromoType.FREE_SHIPPING) {
      // Shipping cost should be passed from frontend
      discountAmount = 0; // Handle in order calculation
    }

    return NextResponse.json({
      valid: true,
      promo: {
        id: promo.id,
        promoCode: promo.promoCode,
        promoName: promo.promoName,
        promoType: promo.promoType,
        discountAmount: Math.round(discountAmount * 100) / 100,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { valid: false, error: "Invalid request", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error validating promo:", error);
    return NextResponse.json(
      { valid: false, error: "Failed to validate promo" },
      { status: 500 }
    );
  }
}
