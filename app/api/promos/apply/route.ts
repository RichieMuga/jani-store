import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const applyPromoSchema = z.object({
  promoCode: z.string(),
  orderId: z.string(),
});

// POST /api/promos/apply - Apply promo to order and track usage
export async function POSTApply(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const { promoCode, orderId } = applyPromoSchema.parse(body);

    const promo = await prisma.promo.findUnique({
      where: { promoCode: promoCode.toUpperCase() },
    });

    if (!promo) {
      return NextResponse.json(
        { error: "Invalid promo code" },
        { status: 404 }
      );
    }

    // Update order with promo
    await prisma.order.update({
      where: { id: orderId },
      data: { promoId: promo.id },
    });

    // Increment promo usage count
    await prisma.promo.update({
      where: { id: promo.id },
      data: { usageCount: { increment: 1 } },
    });

    // Track user usage
    const existingUsage = await prisma.userPromoUsage.findUnique({
      where: {
        userId_promoId: {
          userId: session.user.id,
          promoId: promo.id,
        },
      },
    });

    if (existingUsage) {
      await prisma.userPromoUsage.update({
        where: {
          userId_promoId: {
            userId: session.user.id,
            promoId: promo.id,
          },
        },
        data: {
          usedCount: { increment: 1 },
          lastUsed: new Date(),
        },
      });
    } else {
      await prisma.userPromoUsage.create({
        data: {
          userId: session.user.id,
          promoId: promo.id,
          usedCount: 1,
        },
      });
    }

    return NextResponse.json({
      message: "Promo applied successfully",
      data: { promoId: promo.id },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error applying promo:", error);
    return NextResponse.json(
      { error: "Failed to apply promo" },
      { status: 500 }
    );
  }
}
