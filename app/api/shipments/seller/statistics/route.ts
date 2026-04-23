import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { Prisma } from "@prisma/client";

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
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const baseFilter: Prisma.ShipmentWhereInput = {
      order: {
        orderItems: {
          some: { product: { storeId: store.id } },
        },
      },
      ...(startDate || endDate
        ? {
          createdAt: {
            ...(startDate && { gte: new Date(startDate) }),
            ...(endDate && { lte: new Date(endDate) }),
          },
        }
        : {}),
    };

    const [
      totalShipments,
      pendingShipments,
      inTransitShipments,
      deliveredShipments,
      failedShipments,
      delayedShipments,
      returnRequested,
      shipmentsByCarrier,
      recentShipments,
      deliveredWithDates,
    ] = await Promise.all([
      prisma.shipment.count({ where: baseFilter }),

      prisma.shipment.count({
        where: { ...baseFilter, status: "PENDING" },
      }),

      prisma.shipment.count({
        where: {
          ...baseFilter,
          status: { in: ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"] },
        },
      }),

      prisma.shipment.count({
        where: { ...baseFilter, status: "DELIVERED" },
      }),

      prisma.shipment.count({
        where: { ...baseFilter, status: "FAILED" },
      }),

      prisma.shipment.count({
        where: {
          ...baseFilter,
          status: { in: ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"] },
          estimatedDelivery: { lt: new Date() },
        },
      }),

      prisma.shipment.count({
        where: { ...baseFilter, returnRequested: true },
      }),

      prisma.shipment.groupBy({
        by: ["carrier"],
        where: baseFilter,
        _count: true,
      }),

      prisma.shipment.findMany({
        where: baseFilter,
        take: 10,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          shipmentId: true,
          status: true,
          trackingNumber: true,
          updatedAt: true,
          order: {
            select: {
              id: true,
              user: { select: { name: true, email: true } },
            },
          },
        },
      }),

      prisma.shipment.findMany({
        where: {
          ...baseFilter,
          status: "DELIVERED",
          actualDelivery: { not: null },
          shippedAt: { not: null },
        },
        select: { shippedAt: true, actualDelivery: true },
      }),
    ]);

    let avgDeliveryDays = 0;
    if (deliveredWithDates.length > 0) {
      const totalDays = deliveredWithDates.reduce((sum, shipment) => {
        const days =
          (shipment.actualDelivery!.getTime() - shipment.shippedAt!.getTime()) /
          (1000 * 60 * 60 * 24);
        return sum + days;
      }, 0);
      avgDeliveryDays = totalDays / deliveredWithDates.length;
    }

    return NextResponse.json({
      data: {
        overview: {
          total: totalShipments,
          pending: pendingShipments,
          inTransit: inTransitShipments,
          delivered: deliveredShipments,
          failed: failedShipments,
          delayed: delayedShipments,
          returnRequested,
        },
        performance: {
          avgDeliveryDays: Math.round(avgDeliveryDays * 10) / 10,
          deliveryRate:
            totalShipments > 0
              ? Math.round((deliveredShipments / totalShipments) * 100 * 10) /
              10
              : 0,
          failureRate:
            totalShipments > 0
              ? Math.round((failedShipments / totalShipments) * 100 * 10) / 10
              : 0,
          delayRate:
            inTransitShipments > 0
              ? Math.round((delayedShipments / inTransitShipments) * 100 * 10) /
              10
              : 0,
        },
        carriers: shipmentsByCarrier.map((c) => ({
          carrier: c.carrier,
          count: c._count,
        })),
        recentActivity: recentShipments,
      },
    });
  } catch (error) {
    console.error("GET /api/shipments/seller/statistics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 },
    );
  }
}
