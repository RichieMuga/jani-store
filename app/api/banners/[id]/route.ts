import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { uploadToR2, generateFileKey, deleteFromR2 } from "@/lib/backend/r2-client";
import { z } from "zod";

const updateBannerSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  linkUrl: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SCHEDULED"]).optional(),
  orderIndex: z.number().int().min(0).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

/**
 * PATCH /api/banners/[id]
 * Update a banner's order or other details (Admin only)
 * 
 * Body: {
 *   title?: string
 *   description?: string
 *   linkUrl?: string
 *   status?: "ACTIVE" | "INACTIVE" | "SCHEDULED"
 *   orderIndex?: number
 *   startDate?: ISO string
 *   endDate?: ISO string
 * }
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Check if banner exists
    const existingBanner = await prisma.banner.findUnique({
      where: { id: params.id },
    });

    if (!existingBanner) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const validated = updateBannerSchema.parse(body);

    // Prepare update data
    const updateData: any = {};

    if (validated.title !== undefined) updateData.title = validated.title;
    if (validated.description !== undefined) updateData.description = validated.description;
    if (validated.linkUrl !== undefined) updateData.linkUrl = validated.linkUrl || null;
    if (validated.status !== undefined) updateData.status = validated.status;
    if (validated.orderIndex !== undefined) updateData.orderIndex = validated.orderIndex;
    if (validated.startDate !== undefined) {
      updateData.startDate = validated.startDate ? new Date(validated.startDate) : null;
    }
    if (validated.endDate !== undefined) {
      updateData.endDate = validated.endDate ? new Date(validated.endDate) : null;
    }

    // Update banner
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
        { status: 400 }
      );
    }

    console.error("Error updating banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update banner" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/banners/[id]
 * Update a banner (Admin only)
 * 
 * Content-Type: multipart/form-data
 * 
 * Form Data:
 * - image: File (optional - only if replacing image)
 * - title: string (optional)
 * - description: string (optional)
 * - linkUrl: string (optional)
 * - status: "ACTIVE" | "INACTIVE" | "SCHEDULED" (optional)
 * - orderIndex: number (optional)
 * - startDate: ISO string (optional)
 * - endDate: ISO string (optional)
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Check if banner exists
    const existingBanner = await prisma.banner.findUnique({
      where: { id: params.id },
    });

    if (!existingBanner) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;

    let imageUrl = existingBanner.imageUrl;

    // If new image is provided, upload it and delete old one
    if (imageFile) {
      const validTypes = [
        "image/gif",
        "image/apng",
        "image/webp",
        "video/mp4",
        "video/webm",
      ];

      if (!validTypes.includes(imageFile.type)) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid file type. Only GIF, APNG, WebP, MP4, or WebM are allowed",
          },
          { status: 400 }
        );
      }

      const maxSize = 10 * 1024 * 1024;
      if (imageFile.size > maxSize) {
        return NextResponse.json(
          { success: false, error: "File size must be less than 10MB" },
          { status: 400 }
        );
      }

      // Upload new image
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const fileKey = generateFileKey(imageFile.name, "banners");
      imageUrl = await uploadToR2(buffer, fileKey, imageFile.type);

      // Delete old image
      try {
        const oldFileKey = existingBanner.imageUrl.split("/").pop();
        if (oldFileKey) {
          await deleteFromR2(`banners/${oldFileKey}`);
        }
      } catch (error) {
        console.error("Error deleting old banner image:", error);
      }
    }

    // Parse and validate update data
    const updateData: any = {
      imageUrl,
    };

    if (formData.has("title")) {
      updateData.title = formData.get("title") as string;
    }
    if (formData.has("description")) {
      updateData.description = formData.get("description") as string;
    }
    if (formData.has("linkUrl")) {
      updateData.linkUrl = formData.get("linkUrl") as string || null;
    }
    if (formData.has("status")) {
      updateData.status = formData.get("status") as string;
    }
    if (formData.has("orderIndex")) {
      updateData.orderIndex = parseInt(formData.get("orderIndex") as string);
    }
    if (formData.has("startDate")) {
      const startDate = formData.get("startDate") as string;
      updateData.startDate = startDate ? new Date(startDate) : null;
    }
    if (formData.has("endDate")) {
      const endDate = formData.get("endDate") as string;
      updateData.endDate = endDate ? new Date(endDate) : null;
    }

    // Update banner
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
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/banners/[id]
 * Delete a banner (Admin only)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Check if banner exists
    const banner = await prisma.banner.findUnique({
      where: { id: params.id },
    });

    if (!banner) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 }
      );
    }

    // Delete image from R2
    try {
      const fileKey = banner.imageUrl.split("/").pop();
      if (fileKey) {
        await deleteFromR2(`banners/${fileKey}`);
      }
    } catch (error) {
      console.error("Error deleting banner image from R2:", error);
    }

    // Delete banner from database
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
      { status: 500 }
    );
  }
}
