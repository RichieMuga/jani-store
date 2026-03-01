import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";

export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const skip = (page - 1) * limit;

    const userId = session.user.id;

    const where = {
      userId,
      ...(category && category !== "all"
        ? { category: category.toUpperCase() as any }
        : {}),
      ...(search
        ? {
          OR: [
            { subject: { contains: search, mode: "insensitive" as const } },
            { from: { contains: search, mode: "insensitive" as const } },
            { preview: { contains: search, mode: "insensitive" as const } },
          ],
        }
        : {}),
    };

    const [messages, total, unreadCount] = await Promise.all([
      prisma.message.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          order: { select: { id: true, orderStatus: true } },
          shipment: {
            select: { id: true, status: true, trackingNumber: true },
          },
        },
      }),
      prisma.message.count({ where }),
      prisma.message.count({ where: { userId, read: false } }),
    ]);

    return NextResponse.json({
      data: messages,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 },
    );
  }
}

// Clear all messages
export async function DELETE(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    await prisma.message.deleteMany({ where: { userId: session.user.id } });
    return NextResponse.json({ message: "All messages cleared" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to clear messages" },
      { status: 500 },
    );
  }
}
