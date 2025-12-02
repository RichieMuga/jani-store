import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// =====================================
// VALIDATION SCHEMA
// =====================================

const createPickupStationSchema = z.object({
  stationName: z.string().min(1, "Station name is required"),
  stationCode: z.string().min(2, "Station code is required").toUpperCase(),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  region: z.string().min(1, "Region is required"),
  postalCode: z.string().optional(),
  country: z.string().default("Kenya"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  email: z.string().email().optional(),
  operatingHours: z.string().optional(),
  capacity: z.number().int().min(1).default(100),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  notes: z.string().optional(),
});

// =====================================
// GET /api/pickup-stations - List all pickup stations
// =====================================
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const city = searchParams.get("city");
    const region = searchParams.get("region");
    const isActive = searchParams.get("isActive");
    const search = searchParams.get("search");
    const stationCode = searchParams.get("stationCode");
    
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = {};
    
    if (city) filter.city = { contains: city, mode: "insensitive" };
    if (region) filter.region = { contains: region, mode: "insensitive" };
    if (stationCode) filter.stationCode = stationCode.toUpperCase();
    if (isActive !== null && isActive !== undefined) {
      filter.isActive = isActive === "true";
    }
    if (search) {
      filter.OR = [
        { stationName: { contains: search, mode: "insensitive" } },
        { stationCode: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
      ];
    }

    const [stations, total] = await Promise.all([
      prisma.pickupStation.findMany({
        where: filter,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              shipments: true,
            },
          },
        },
      }),
      prisma.pickupStation.count({ where: filter }),
    ]);

    return NextResponse.json({
      data: stations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching pickup stations:", error);
    return NextResponse.json(
      { error: "Failed to fetch pickup stations" },
      { status: 500 }
    );
  }
}

// =====================================
// POST /api/pickup-stations - Create new pickup station
// =====================================
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = createPickupStationSchema.parse(body);

    // Check if station code already exists
    const existing = await prisma.pickupStation.findUnique({
      where: { stationCode: validated.stationCode },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Station code already exists" },
        { status: 400 }
      );
    }

    const station = await prisma.pickupStation.create({
      data: validated,
      include: {
        _count: {
          select: {
            shipments: true,
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Pickup station created successfully", data: station },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    console.error("Error creating pickup station:", error);
    return NextResponse.json(
      { error: "Failed to create pickup station" },
      { status: 500 }
    );
  }
}
