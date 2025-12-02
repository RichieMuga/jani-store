import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// =====================================
// VALIDATION SCHEMA
// =====================================

const updatePickupStationSchema = z.object({
  stationName: z.string().optional(),
  stationCode: z.string().toUpperCase().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  region: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional(),
  operatingHours: z.string().optional(),
  isActive: z.boolean().optional(),
  capacity: z.number().int().min(1).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  notes: z.string().optional(),
});

// =====================================
// GET /api/pickup-stations/[id] - Get single pickup station
// =====================================
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const station = await prisma.pickupStation.findFirst({
      where: {
        OR: [
          { id: params.id },
          { stationId: params.id },
          { stationCode: params.id.toUpperCase() },
        ],
      },
      include: {
        _count: {
          select: {
            shipments: true,
          },
        },
        shipments: {
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            shipmentId: true,
            trackingNumber: true,
            status: true,
            pickupCode: true,
            isPickup: true,
            createdAt: true,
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
        },
      },
    });

    if (!station) {
      return NextResponse.json(
        { error: "Pickup station not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: station });
  } catch (error) {
    console.error("Error fetching pickup station:", error);
    return NextResponse.json(
      { error: "Failed to fetch pickup station" },
      { status: 500 }
    );
  }
}

// =====================================
// PATCH /api/pickup-stations/[id] - Update pickup station
// =====================================
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updatePickupStationSchema.parse(body);

    // Find station by id, stationId, or stationCode
    const station = await prisma.pickupStation.findFirst({
      where: {
        OR: [
          { id: params.id },
          { stationId: params.id },
          { stationCode: params.id.toUpperCase() },
        ],
      },
    });

    if (!station) {
      return NextResponse.json(
        { error: "Pickup station not found" },
        { status: 404 }
      );
    }

    // Check if station code is being changed and if it already exists
    if (validated.stationCode && validated.stationCode !== station.stationCode) {
      const existing = await prisma.pickupStation.findUnique({
        where: { stationCode: validated.stationCode },
      });

      if (existing) {
        return NextResponse.json(
          { error: "Station code already exists" },
          { status: 400 }
        );
      }
    }

    const updatedStation = await prisma.pickupStation.update({
      where: { id: station.id },
      data: validated,
      include: {
        _count: {
          select: {
            shipments: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Pickup station updated successfully",
      data: updatedStation,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    console.error("Error updating pickup station:", error);
    return NextResponse.json(
      { error: "Failed to update pickup station" },
      { status: 500 }
    );
  }
}

// =====================================
// DELETE /api/pickup-stations/[id] - Delete pickup station
// =====================================
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Find station by id, stationId, or stationCode
    const station = await prisma.pickupStation.findFirst({
      where: {
        OR: [
          { id: params.id },
          { stationId: params.id },
          { stationCode: params.id.toUpperCase() },
        ],
      },
      include: {
        _count: {
          select: {
            shipments: true,
          },
        },
      },
    });

    if (!station) {
      return NextResponse.json(
        { error: "Pickup station not found" },
        { status: 404 }
      );
    }

    // Check if station has existing shipments
    if (station._count.shipments > 0) {
      return NextResponse.json(
        { 
          error: "Cannot delete station with existing shipments. Deactivate it instead.",
          shipmentsCount: station._count.shipments,
        },
        { status: 400 }
      );
    }

    await prisma.pickupStation.delete({
      where: { id: station.id },
    });

    return NextResponse.json({
      message: "Pickup station deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting pickup station:", error);
    return NextResponse.json(
      { error: "Failed to delete pickup station" },
      { status: 500 }
    );
  }
}
