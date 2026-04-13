import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/backend/auth-middleware";
import { prisma } from "@/lib/backend/prisma";

const percentageChange = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100 * 10) / 10;
};

export async function GET(req: NextRequest) {
  const session = await requireRole(req, ["ADMIN", "MODERATOR", "SELLER"]);
  if (session instanceof NextResponse) return session;

  const isSeller = session.user.role === "SELLER";

  try {
    const now = new Date();

    // Current month range
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
    );

    // Previous month range
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      0,
      23,
      59,
      59,
    );

    // For sellers: resolve their store IDs once and scope all queries through orderItems
    const sellerStoreIds = isSeller
      ? (
        await prisma.store.findMany({
          where: { userId: session.user.id },
          select: { id: true },
        })
      ).map((s) => s.id)
      : null;

    // Scoping filter — only applied for sellers
    const sellerOrderFilter = sellerStoreIds
      ? {
        orderItems: {
          some: { product: { storeId: { in: sellerStoreIds } } },
        },
      }
      : {};

    // ── Total Sales ──
    const [currentSales, prevSales] = await Promise.all([
      prisma.order.aggregate({
        _sum: { totalPrice: true },
        where: {
          orderStatus: { in: ["PAID", "DELIVERED", "SHIPPED"] },
          createdAt: { gte: currentMonthStart, lte: currentMonthEnd },
          ...sellerOrderFilter,
        },
      }),
      prisma.order.aggregate({
        _sum: { totalPrice: true },
        where: {
          orderStatus: { in: ["PAID", "DELIVERED", "SHIPPED"] },
          createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
          ...sellerOrderFilter,
        },
      }),
    ]);

    // ── Total Revenue (completed payments) ──
    // Sellers see revenue from payments linked to their orders
    const sellerPaymentFilter = sellerStoreIds
      ? {
        order: {
          orderItems: {
            some: { product: { storeId: { in: sellerStoreIds } } },
          },
        },
      }
      : {};

    const [currentRevenue, prevRevenue] = await Promise.all([
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          paymentStatus: "COMPLETED",
          createdAt: { gte: currentMonthStart, lte: currentMonthEnd },
          ...sellerPaymentFilter,
        },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          paymentStatus: "COMPLETED",
          createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
          ...sellerPaymentFilter,
        },
      }),
    ]);

    // ── Total Customers ──
    // Admins: all users with USER role
    // Sellers: distinct buyers who placed orders containing their products
    const [currentCustomers, prevCustomers] = isSeller
      ? await Promise.all([
        prisma.order
          .findMany({
            where: {
              createdAt: { gte: currentMonthStart, lte: currentMonthEnd },
              ...sellerOrderFilter,
            },
            select: { userId: true },
            distinct: ["userId"],
          })
          .then((r) => r.length),
        prisma.order
          .findMany({
            where: {
              createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
              ...sellerOrderFilter,
            },
            select: { userId: true },
            distinct: ["userId"],
          })
          .then((r) => r.length),
      ])
      : await Promise.all([
        prisma.user.count({
          where: {
            role: "USER",
            createdAt: { gte: currentMonthStart, lte: currentMonthEnd },
          },
        }),
        prisma.user.count({
          where: {
            role: "USER",
            createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
          },
        }),
      ]);

    // ── Total Orders ──
    const [currentOrders, prevOrders] = await Promise.all([
      prisma.order.count({
        where: {
          createdAt: { gte: currentMonthStart, lte: currentMonthEnd },
          ...sellerOrderFilter,
        },
      }),
      prisma.order.count({
        where: {
          createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
          ...sellerOrderFilter,
        },
      }),
    ]);

    const totalSalesCurrent = Number(currentSales._sum.totalPrice ?? 0);
    const totalSalesPrev = Number(prevSales._sum.totalPrice ?? 0);
    const totalRevenueCurrent = Number(currentRevenue._sum.amount ?? 0);
    const totalRevenuePrev = Number(prevRevenue._sum.amount ?? 0);

    return NextResponse.json({
      success: true,
      scope: isSeller ? "store" : "platform",
      data: {
        totalSales: {
          figure: totalSalesCurrent,
          figureName: "KES",
          percentage: percentageChange(totalSalesCurrent, totalSalesPrev),
        },
        totalRevenue: {
          figure: totalRevenueCurrent,
          figureName: "KES",
          percentage: percentageChange(totalRevenueCurrent, totalRevenuePrev),
        },
        totalCustomers: {
          figure: currentCustomers,
          figureName: "People",
          percentage: percentageChange(currentCustomers, prevCustomers),
        },
        totalOrders: {
          figure: currentOrders,
          figureName: "Orders",
          percentage: percentageChange(currentOrders, prevOrders),
        },
      },
    });
  } catch (error) {
    console.error("[DASHBOARD_STATS_ERROR]", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard statistics" },
      { status: 500 },
    );
  }
}
