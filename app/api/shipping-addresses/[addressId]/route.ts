import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { UserRole } from "@prisma/client";

// Validation schema
const updateShippingAddressSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number must be at least 10 characters").optional(),
  city: z.string().min(1, "City is required").optional(),
  region: z.string().min(1, "Region is required").optional(),
  houseNumber: z.string().min(1, "House number is required").optional(),
  additionalInformation: z.string().optional().nullable(),
});

// GET /api/shipping-addresses/[addressId] - Get single shipping address
export async function GET(
  req: NextRequest,
  { params }: { params: { addressId: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { addressId } = params;

    const address = await prisma.shippingAddress.findUnique({
      where: { id: addressId },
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
        orders: {
          select: {
            id: true,
            orderStatus: true,
            totalPrice: true,
            orderDate: true,
          },
          orderBy: {
            orderDate: "desc",
          },
          take: 5,
        },
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    if (!address) {
      return NextResponse.json(
        { error: "Shipping address not found" },
        { status: 404 }
      );
    }

    // Authorization check
    if (session.user.role === UserRole.USER || session.user.role === UserRole.SELLER) {
      if (address.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Unauthorized to view this address" },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ data: address });
  } catch (error) {
    console.error("Error fetching shipping address:", error);
    return NextResponse.json(
      { error: "Failed to fetch shipping address" },
      { status: 500 }
    );
  }
}

// PATCH /api/shipping-addresses/[addressId] - Update shipping address
export async function PATCH(
  req: NextRequest,
  { params }: { params: { addressId: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { addressId } = params;
    const body = await req.json();
    const validated = updateShippingAddressSchema.parse(body);

    // Fetch address
    const address = await prisma.shippingAddress.findUnique({
      where: { id: addressId },
    });

    if (!address) {
      return NextResponse.json(
        { error: "Shipping address not found" },
        { status: 404 }
      );
    }

    // Authorization check - Users and Sellers can update their own addresses
    // Admins and Moderators can update any address
    if (session.user.role === UserRole.USER || session.user.role === UserRole.SELLER) {
      if (address.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Unauthorized to update this address" },
          { status: 403 }
        );
      }
    }

    // Update the address
    const updatedAddress = await prisma.shippingAddress.update({
      where: { id: addressId },
      data: validated,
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

    return NextResponse.json({
      message: "Shipping address updated successfully",
      data: updatedAddress,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating shipping address:", error);
    return NextResponse.json(
      { error: "Failed to update shipping address" },
      { status: 500 }
    );
  }
}

// DELETE /api/shipping-addresses/[addressId] - Delete shipping address
export async function DELETE(
  req: NextRequest,
  { params }: { params: { addressId: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { addressId } = params;

    // Fetch address
    const address = await prisma.shippingAddress.findUnique({
      where: { id: addressId },
      include: {
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    if (!address) {
      return NextResponse.json(
        { error: "Shipping address not found" },
        { status: 404 }
      );
    }

    // Authorization check
    if (session.user.role === UserRole.USER || session.user.role === UserRole.SELLER) {
      if (address.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Unauthorized to delete this address" },
          { status: 403 }
        );
      }
    }

    // Check if address is used in any orders
    if (address._count.orders > 0) {
      return NextResponse.json(
        { 
          error: "Cannot delete address that is associated with existing orders",
          ordersCount: address._count.orders
        },
        { status: 400 }
      );
    }

    // Delete address
    await prisma.shippingAddress.delete({
      where: { id: addressId },
    });

    return NextResponse.json({
      message: "Shipping address deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting shipping address:", error);
    return NextResponse.json(
      { error: "Failed to delete shipping address" },
      { status: 500 }
    );
  }
}
