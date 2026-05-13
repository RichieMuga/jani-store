import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import {
  uploadToR2,
  generateFileKey,
  deleteFromR2,
} from "@/lib/backend/r2-client";
import { z } from "zod";

const updateBannerSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  linkUrl: z.string().nullable().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SCHEDULED"]).optional(),
  orderIndex: z.number().int().min(0).optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
});

const VALID_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/apng",
  "image/webp",
  "video/mp4",
  "video/webm",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * GET /api/banners/[id]
 * Get a single banner by ID (Admin only)
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const banner = await prisma.banner.findUnique({
      where: { id: params.id },
    });

    if (!banner) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: banner,
    });
  } catch (error) {
    console.error("Error fetching banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch banner" },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/banners/[id]
 * Partially update a banner (Admin only)
 *
 * Content-Type: application/json
 *
 * Body:
 * - title?: string
 * - description?: string
 * - linkUrl?: string
 * - status?: "ACTIVE" | "INACTIVE" | "SCHEDULED"
 * - orderIndex?: number
 * - startDate?: ISO string
 * - endDate?: ISO string
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const existingBanner = await prisma.banner.findUnique({
      where: { id: params.id },
    });

    if (!existingBanner) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 },
      );
    }

    // Guard against empty or malformed JSON body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Request body must be valid JSON" },
        { status: 400 },
      );
    }

    const validated = updateBannerSchema.parse(body);

    const updateData: any = {};

    if (validated.title !== undefined) updateData.title = validated.title;
    if (validated.description !== undefined)
      updateData.description = validated.description ?? null;
    if (validated.linkUrl !== undefined)
      updateData.linkUrl = validated.linkUrl ?? null;
    if (validated.status !== undefined) updateData.status = validated.status;
    if (validated.orderIndex !== undefined)
      updateData.orderIndex = validated.orderIndex;
    if (validated.startDate !== undefined) {
      updateData.startDate = validated.startDate
        ? new Date(validated.startDate)
        : null;
    }
    if (validated.endDate !== undefined) {
      updateData.endDate = validated.endDate
        ? new Date(validated.endDate)
        : null;
    }

    const updatedBanner = await prisma.banner.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Banner updated successfully",
      data: updatedBanner,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 },
      );
    }

    console.error("Error updating banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update banner" },
      { status: 500 },
    );
  }
}

/**
 * PUT /api/banners/[id]
 * Replace a banner including optional image (Admin only)
 *
 * Content-Type: multipart/form-data
 *
 * Form Data:
 * - image?: File (JPEG, PNG, GIF, APNG, WebP, MP4, or WebM)
 * - title?: string
 * - description?: string
 * - linkUrl?: string
 * - status?: "ACTIVE" | "INACTIVE" | "SCHEDULED"
 * - orderIndex?: number
 * - startDate?: ISO string
 * - endDate?: ISO string
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const existingBanner = await prisma.banner.findUnique({
      where: { id: params.id },
    });

    if (!existingBanner) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 },
      );
    }

    const formData = await req.formData();

    // Helper: convert null (missing field) to undefined
    const get = (key: string) => formData.get(key) ?? undefined;

    const imageFile = formData.get("image") as File | null;
    let imageUrl = existingBanner.imageUrl;

    if (imageFile) {
      if (!VALID_MIME_TYPES.includes(imageFile.type)) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Invalid file type. Only JPEG, PNG, GIF, APNG, WebP, MP4, or WebM are allowed",
          },
          { status: 400 },
        );
      }

      if (imageFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { success: false, error: "File size must be less than 10MB" },
          { status: 400 },
        );
      }

      // Upload new image
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const fileKey = generateFileKey(imageFile.name, "banners");
      imageUrl = await uploadToR2(buffer, fileKey, imageFile.type);

      // Delete old image — best effort, don't fail the request if this errors
      try {
        const oldFileKey = existingBanner.imageUrl.split("/").pop();
        if (oldFileKey) await deleteFromR2(`banners/${oldFileKey}`);
      } catch (err) {
        console.error("Error deleting old banner image:", err);
      }
    }

    const updateData: any = { imageUrl };

    if (formData.has("title")) updateData.title = get("title");
    if (formData.has("description"))
      updateData.description = get("description");
    if (formData.has("linkUrl")) updateData.linkUrl = get("linkUrl") ?? null;
    if (formData.has("status")) updateData.status = get("status");
    if (formData.has("orderIndex")) {
      updateData.orderIndex =
        parseInt(formData.get("orderIndex") as string) || 0;
    }
    if (formData.has("startDate")) {
      const startDate = get("startDate") as string | undefined; // Fix: cast to string
      updateData.startDate = startDate ? new Date(startDate) : null;
    }
    if (formData.has("endDate")) {
      const endDate = get("endDate") as string | undefined; // Fix: typo + cast to string
      updateData.endDate = endDate ? new Date(endDate) : null;
    }

    const updatedBanner = await prisma.banner.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Banner updated successfully",
      data: updatedBanner,
    });
  } catch (error) {
    console.error("Error updating banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update banner" },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/banners/[id]
 * Delete a banner and its image from R2 (Admin only)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const banner = await prisma.banner.findUnique({
      where: { id: params.id },
    });

    if (!banner) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 },
      );
    }

    // Delete image from R2 — best effort, don't fail the request if this errors
    try {
      const fileKey = banner.imageUrl.split("/").pop();
      if (fileKey) await deleteFromR2(`banners/${fileKey}`);
    } catch (err) {
      console.error("Error deleting banner image from R2:", err);
    }

    await prisma.banner.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete banner" },
      { status: 500 },
    );
  }
}
