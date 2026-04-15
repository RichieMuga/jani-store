import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";

/**
 * GET /api/stores/seller
 * Returns only the stores that belong to the currently authenticated seller.
 *
 * Required role: ADMIN, SELLER
 */
export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  const sellerId = authCheck.user.id;

  try {
    const stores = await prisma.store.findMany({
      where: { userId: sellerId },
      select: {
        id: true,
        storeName: true,
        location: true,
        createdAt: true,
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, stores });
  } catch (error) {
    console.error("Error fetching seller stores:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch stores" },
      { status: 500 },
    );
  }
}
