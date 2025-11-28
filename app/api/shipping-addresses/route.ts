import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { UserRole } from "@prisma/client";

// Validation schemas
const createShippingAddressSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number must be at least 10 characters"),
  city: z.string().min(1, "City is required"),
  region: z.string().min(1, "Region is required"),
  houseNumber: z.string().min(1, "House number is required"),
  additionalInformation: z.string().optional().nullable(),
  isDefault: z.boolean().optional().default(false),
});

// GET /api/shipping-addresses - Get all shipping addresses
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build where clause based on role
    let where: any = {};

    if (session.user.role === UserRole.USER) {
      // Users can only see their own addresses
      where.userId = session.user.id;
    } else if (session.user.role === UserRole.SELLER) {
      // Sellers can only see their own addresses
      where.userId = session.user.id;
    } else if (session.user.role === UserRole.ADMIN || session.user.role === UserRole.MODERATOR) {
      // Admin and Moderator can see all addresses or filter by userId
      if (userId) {
        where.userId = userId;
      }
    }

    const [addresses, total] = await Promise.all([
      prisma.shippingAddress.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              firstName: true,
              lastName: true,
            },
          },
          _count: {
            select: {
              orders: true,
            },
          },
        },
      }),
      prisma.shippingAddress.count({ where }),
    ]);

    return NextResponse.json({
      data: addresses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching shipping addresses:", error);
    return NextResponse.json(
      { error: "Failed to fetch shipping addresses" },
      { status: 500 }
    );
  }
}

// POST /api/shipping-addresses - Create new shipping address
export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = createShippingAddressSchema.parse(body);

    // Generate unique shipping ID
    const shippingId = `SHIP-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    // If this is set as default, unset other default addresses
    const address = await prisma.$transaction(async (tx) => {
      if (validated.isDefault) {
        // Remove default flag from other addresses
        await tx.shippingAddress.updateMany({
          where: {
            userId: session.user.id,
            isDefault: true,
          },
          data: {
            isDefault: false,
          },
        });
      }

      // Create new address
      return await tx.shippingAddress.create({
        data: {
          ...validated,
          shippingId,
          userId: session.user.id,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
      });
    });

    return NextResponse.json(
      { message: "Shipping address created successfully", data: address },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error creating shipping address:", error);
    return NextResponse.json(
      { error: "Failed to create shipping address" },
      { status: 500 }
    );
  }
}
