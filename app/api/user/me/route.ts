import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";

// GET /api/user/me - Get current authenticated user's comprehensive information
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    // Fetch user with related data needed for the profile
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        // Include shipping addresses
        shippingAddresses: {
          orderBy: {
            isDefault: "desc", // Default addresses first
          },
        },
        // Include orders for statistics
        orders: {
          select: {
            id: true,
            totalPrice: true,
            orderDate: true,
            orderStatus: true,
          },
          orderBy: {
            orderDate: "desc",
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Calculate user statistics
    const totalOrders = user.orders.length;
    const totalSpent = user.orders.reduce(
      (sum, order) => sum + Number(order.totalPrice),
      0,
    );
    const lastOrder = user.orders.length > 0 ? user.orders[0] : null;

    // Format the last order date
    const lastOrderDate = lastOrder
      ? lastOrder.orderDate
        .toISOString()
        .split("T")[0]
        .split("-")
        .reverse()
        .join("/")
      : null;

    // Format addresses to match component structure
    const formattedAddresses = user.shippingAddresses.map((addr) => ({
      id: addr.id,
      shippingId: addr.shippingId,
      isDefault: addr.isDefault,
      address1: addr.houseNumber, // This might need adjustment based on how you store addresses
      address2: addr.additionalInformation,
      city: addr.city,
      region: addr.region,
      phoneNumber: addr.phoneNumber,
    }));

    // Combine user data with statistics
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName:
        user.firstName && user.lastName
          ? `${user.firstName} ${user.lastName}`
          : user.name || user.email.split("@")[0],
      phone: user.phone_number,
      image: user.image,
      profileImage: user.profileImage,
      role: user.role,
      status: "Active", // You might want to derive this from user data
      joinDate: user.createdAt
        .toISOString()
        .split("T")[0]
        .split("-")
        .reverse()
        .join("/"),

      // Statistics
      totalOrders,
      totalSpent,
      lastOrder: lastOrderDate,

      // Addresses
      addresses: formattedAddresses,
      defaultAddress:
        formattedAddresses.find((addr) => addr.isDefault) ||
        formattedAddresses[0],

      // Account metadata
      emailVerified: user.emailVerified,
      seller: user.seller,

      // Timestamps
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return NextResponse.json({ data: userData });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "Failed to fetch user information" },
      { status: 500 },
    );
  }
}

// PATCH /api/user/me - Update current user's information
export async function PATCH(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const { firstName, lastName, phone_number, name } = body;

    // Update user information
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        firstName,
        lastName,
        phone_number,
        name:
          name ||
          (firstName && lastName ? `${firstName} ${lastName}` : undefined),
      },
      select: {
        id: true,
        email: true,
        name: true,
        firstName: true,
        lastName: true,
        phone_number: true,
        image: true,
        profileImage: true,
        role: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user information" },
      { status: 500 },
    );
  }
}
