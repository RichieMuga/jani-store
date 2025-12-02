import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";

// =====================================
// GET /api/shipments/statistics - Dashboard statistics
// =====================================
export async function GET(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get("storeId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Build base filter
    let baseFilter: any = {};

    // If seller, only show their statistics
    if (authCheck.user.role === "SELLER") {
      baseFilter.order = {
        orderItems: {
          some: {
            product: {
              store: {
                userId: authCheck.user.id,
              },
            },
          },
        },
      };
    }

    // Admin can filter by store
    if (authCheck.user.role === "ADMIN" && storeId) {
      baseFilter.order = {
        orderItems: {
          some: {
            product: {
              storeId: storeId,
            },
          },
        },
      };
    }

    // Add date range filter
    if (startDate || endDate) {
      baseFilter.createdAt = {};
      if (startDate) baseFilter.createdAt.gte = new Date(startDate);
      if (endDate) baseFilter.createdAt.lte = new Date(endDate);
    }

    // Get statistics
    const [
      totalShipments,
      pendingShipments,
      inTransitShipments,
      deliveredShipments,
      failedShipments,
      delayedShipments,
      returnRequested,
      avgDeliveryTime,
    ] = await Promise.all([
      // Total shipments
      prisma.shipment.count({ where: baseFilter }),
      
      // Pending
      prisma.shipment.count({
        where: { ...baseFilter, status: "PENDING" },
      }),
      
      // In transit
      prisma.shipment.count({
        where: {
          ...baseFilter,
          status: { in: ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"] },
        },
      }),
      
      // Delivered
      prisma.shipment.count({
        where: { ...baseFilter, status: "DELIVERED" },
      }),
      
      // Failed
      prisma.shipment.count({
        where: { ...baseFilter, status: "FAILED" },
      }),
      
      // Delayed
      prisma.shipment.count({
        where: {
          ...baseFilter,
          status: { in: ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"] },
          estimatedDelivery: { lt: new Date() },
        },
      }),
      
      // Return requested
      prisma.shipment.count({
        where: { ...baseFilter, returnRequested: true },
      }),
      
      // Average delivery time (delivered shipments)
      prisma.shipment.aggregate({
        where: {
          ...baseFilter,
          status: "DELIVERED",
          actualDelivery: { not: null },
          shippedAt: { not: null },
        },
        _avg: {
          // We'll calculate this manually in the response
        },
      }),
    ]);

    // Calculate average delivery time manually
    const deliveredWithDates = await prisma.shipment.findMany({
      where: {
        ...baseFilter,
        status: "DELIVERED",
        actualDelivery: { not: null },
        shippedAt: { not: null },
      },
      select: {
        shippedAt: true,
        actualDelivery: true,
      },
    });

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

    // Get shipments by carrier
    const shipmentsByCarrier = await prisma.shipment.groupBy({
      by: ["carrier"],
      where: baseFilter,
      _count: true,
    });

    // Get recent activity
    const recentShipments = await prisma.shipment.findMany({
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
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        overview: {
          total: totalShipments,
          pending: pendingShipments,
          inTransit: inTransitShipments,
          delivered: deliveredShipments,
          failed: failedShipments,
          delayed: delayedShipments,
          returnRequested: returnRequested,
        },
        performance: {
          avgDeliveryDays: Math.round(avgDeliveryDays * 10) / 10,
          deliveryRate: totalShipments > 0 
            ? Math.round((deliveredShipments / totalShipments) * 100 * 10) / 10 
            : 0,
          failureRate: totalShipments > 0
            ? Math.round((failedShipments / totalShipments) * 100 * 10) / 10
            : 0,
          delayRate: inTransitShipments > 0
            ? Math.round((delayedShipments / inTransitShipments) * 100 * 10) / 10
            : 0,
        },
        carriers: shipmentsByCarrier.map((carrier) => ({
          carrier: carrier.carrier,
          count: carrier._count,
        })),
        recentActivity: recentShipments,
      },
    });
  } catch (error) {
    console.error("Error fetching shipment statistics:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 }
    );
  }
}

