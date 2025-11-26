import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

// Validation schema for updates
const updateStoreSchema = z.object({
  storeName: z.string().min(1, "Store name is required").optional(),
  location: z.string().optional().nullable(),
  contactInfo: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

// GET /api/stores/[id] - Get single store by ID
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const store = await prisma.store.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            firstName: true,
            lastName: true,
            profileImage: true,
          },
        },
        products: {
          take: 10,
          orderBy: { createdAt: "desc" },
          include: {
            category: true,
            images: {
              take: 1,
              orderBy: { createdAt: "asc" },
            },
          },
        },
        promos: {
          where: {
            status: "ACTIVE",
            startDate: { lte: new Date() },
            endDate: { gte: new Date() },
          },
          take: 5,
        },
        _count: {
          select: {
            products: true,
            promos: true,
          },
        },
      },
    });

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    return NextResponse.json({ data: store });
  } catch (error) {
    console.error("Error fetching store:", error);
    return NextResponse.json(
      { error: "Failed to fetch store" },
      { status: 500 }
    );
  }
}

// PATCH /api/stores/[id] - Update store
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = updateStoreSchema.parse(body);

    // Check if store exists and belongs to user (or user is admin)
    const existingStore = await prisma.store.findUnique({
      where: { id: params.id },
      select: { userId: true },
    });

    if (!existingStore) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    // Check authorization
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    const isOwner = existingStore.userId === session.user.id;
    const isAdmin = user?.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized to update this store" },
        { status: 403 }
      );
    }

    const updatedStore = await prisma.store.update({
      where: { id: params.id },
      data: validated,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            products: true,
            promos: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Store updated successfully",
      data: updatedStore,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    console.error("Error updating store:", error);
    return NextResponse.json(
      { error: "Failed to update store" },
      { status: 500 }
    );
  }
}

// DELETE /api/stores/[id] - Delete store
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    // Check if store exists and get owner info
    const existingStore = await prisma.store.findUnique({
      where: { id: params.id },
      select: {
        userId: true,
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!existingStore) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    // Check authorization
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    const isOwner = existingStore.userId === session.user.id;
    const isAdmin = user?.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized to delete this store" },
        { status: 403 }
      );
    }

    // Warn if store has products
    if (existingStore._count.products > 0) {
      const forceDelete = req.nextUrl.searchParams.get("force") === "true";

      if (!forceDelete) {
        return NextResponse.json(
          {
            error: "Store has products",
            message: `This store has ${existingStore._count.products} product(s). Add ?force=true to delete anyway.`,
            productsCount: existingStore._count.products,
          },
          { status: 400 }
        );
      }
    }

    await prisma.store.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Store deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting store:", error);
    return NextResponse.json(
      { error: "Failed to delete store" },
      { status: 500 }
    );
  }
}
