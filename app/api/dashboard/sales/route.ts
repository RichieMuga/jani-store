import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/backend/auth-middleware";
import { prisma } from "@/lib/backend/prisma";

/**
 * GET /api/dashboard/sales
 *
 * Query params:
 *   period  → "7d" | "30d" | "90d" | "12m"  (default: "90d")
 *   storeId → ADMIN/MODERATOR only — optionally scope to a specific store
 *
 * Sellers are automatically scoped to their own stores.
 * Returns daily sales aggregated by date (or monthly for "12m").
 */
export async function GET(req: NextRequest) {
  const session = await requireRole(req, ["ADMIN", "MODERATOR", "SELLER"]);
  if (session instanceof NextResponse) return session;

  const isSeller = session.user.role === "SELLER";

  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") ?? "90d";

    // Sellers are always scoped to their own store IDs — ignore any storeId param
    // Admins/Moderators can optionally filter by a specific storeId
    let storeIds: string[] | null = null;

    if (isSeller) {
      const sellerStores = await prisma.store.findMany({
        where: { userId: session.user.id },
        select: { id: true },
      });
      storeIds = sellerStores.map((s) => s.id);

      // Seller has no stores — return empty data immediately
      if (storeIds.length === 0) {
        return NextResponse.json({
          success: true,
          scope: "store",
          data: {
            period,
            groupedBy: "day",
            chartData: [],
            summary: {
              totalSales: 0,
              currency: "KES",
              trendPercentage: 0,
              dataPoints: 0,
            },
          },
        });
      }
    } else {
      // Admin/Moderator: optionally filter by a single storeId query param
      const storeIdParam = searchParams.get("storeId");
      if (storeIdParam) storeIds = [storeIdParam];
    }

    const now = new Date();
    let startDate: Date;
    let groupByMonth = false;

    switch (period) {
      case "7d":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case "30d":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 30);
        break;
      case "12m":
        startDate = new Date(now);
        startDate.setFullYear(now.getFullYear() - 1);
        groupByMonth = true;
        break;
      case "90d":
      default:
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 90);
        break;
    }

    // Build the store scope filter once
    const storeFilter = storeIds
      ? { orderItems: { some: { product: { storeId: { in: storeIds } } } } }
      : {};

    // Fetch all qualifying orders in the date range
    const orders = await prisma.order.findMany({
      where: {
        orderStatus: { in: ["PAID", "DELIVERED", "SHIPPED", "PROCESSING"] },
        createdAt: { gte: startDate, lte: now },
        ...storeFilter,
      },
      select: {
        totalPrice: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Aggregate by day or month
    const aggregated: Record<string, number> = {};

    for (const order of orders) {
      const date = order.createdAt;
      const key = groupByMonth
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}` // "2024-10"
        : date.toISOString().split("T")[0]; // "2024-10-01"

      aggregated[key] = (aggregated[key] ?? 0) + Number(order.totalPrice);
    }

    // Fill in zero-value dates so the chart has a continuous x-axis
    const filledData: { date: string; sales: number }[] = [];

    if (groupByMonth) {
      const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      while (cursor <= now) {
        const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
        filledData.push({ date: key, sales: Math.round(aggregated[key] ?? 0) });
        cursor.setMonth(cursor.getMonth() + 1);
      }
    } else {
      const cursor = new Date(startDate);
      cursor.setHours(0, 0, 0, 0);
      while (cursor <= now) {
        const key = cursor.toISOString().split("T")[0];
        filledData.push({ date: key, sales: Math.round(aggregated[key] ?? 0) });
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    // Summary stats
    const totalSales = filledData.reduce((sum, d) => sum + d.sales, 0);
    const firstHalf = filledData.slice(0, Math.floor(filledData.length / 2));
    const secondHalf = filledData.slice(Math.floor(filledData.length / 2));
    const firstHalfTotal = firstHalf.reduce((s, d) => s + d.sales, 0);
    const secondHalfTotal = secondHalf.reduce((s, d) => s + d.sales, 0);

    // Fixed
    const trendPercentage =
      firstHalfTotal === 0
        ? secondHalfTotal > 0
          ? 100
          : 0 // or use Infinity / a sentinel value
        : ((secondHalfTotal - firstHalfTotal) / firstHalfTotal) * 100;

    return NextResponse.json({
      success: true,
      scope: isSeller ? "store" : "platform",
      data: {
        period,
        groupedBy: groupByMonth ? "month" : "day",
        chartData: filledData,
        summary: {
          totalSales: Math.round(totalSales),
          currency: "KES",
          trendPercentage,
          dataPoints: filledData.length,
          startDate: startDate.toISOString().split("T")[0],
          endDate: now.toISOString().split("T")[0],
        },
      },
    });
  } catch (error) {
    console.error("[DASHBOARD_SALES_ERROR]", error);
    return NextResponse.json(
      { error: "Failed to fetch sales data" },
      { status: 500 },
    );
  }
}
