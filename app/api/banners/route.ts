import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { uploadToR2, generateFileKey } from "@/lib/backend/r2-client";
import { z } from "zod";

const createBannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  linkUrl: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SCHEDULED"]).default("INACTIVE"),
  orderIndex: z.number().int().min(0).default(0),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

/**
 * GET /api/banners
 * Get all banners (public) or filter by status
 * 
 * Query params:
 * - status: "ACTIVE" | "INACTIVE" | "SCHEDULED" (optional)
 * - includeInactive: "true" | "false" (admin only)
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const where: any = {};

    // Public users only see active banners within date range
    if (!includeInactive) {
      where.status = "ACTIVE";
      where.OR = [
        {
          AND: [
            { startDate: { lte: new Date() } },
            { endDate: { gte: new Date() } },
          ],
        },
        {
          AND: [
            { startDate: null },
            { endDate: null },
          ],
        },
        {
          AND: [
            { startDate: { lte: new Date() } },
            { endDate: null },
          ],
        },
      ];
    }

    const banners = await prisma.banner.findMany({
      where,
      orderBy: { orderIndex: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: banners,
    });
  } catch (error) {
    console.error("Error fetching banners:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch banners" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/banners
 * Create a new banner (Admin only)
 * 
 * Content-Type: multipart/form-data
 * 
 * Form Data:
 * - image: File (GIF, APNG, WebP, or MP4)
 * - title: string
 * - description: string (optional)
 * - linkUrl: string (optional)
 * - status: "ACTIVE" | "INACTIVE" | "SCHEDULED"
 * - orderIndex: number
 * - startDate: ISO string (optional)
 * - endDate: ISO string (optional)
 */
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const formData = await req.formData();
    const imageFile = formData.get("image") as File;

    if (!imageFile) {
      return NextResponse.json(
        { success: false, error: "Image file is required" },
        { status: 400 }
      );
    }

    // Validate file type (JPEG, JPG, PNG, GIF, APNG, WebP, or video)
    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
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

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (imageFile.size > maxSize) {
      return NextResponse.json(
        { success: false, error: "File size must be less than 10MB" },
        { status: 400 }
      );
    }

    // Parse and validate banner data
    const bannerData = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      linkUrl: formData.get("linkUrl") as string,
      status: formData.get("status") as string,
      orderIndex: parseInt(formData.get("orderIndex") as string) || 0,
      startDate: formData.get("startDate") as string,
      endDate: formData.get("endDate") as string,
    };

    const validated = createBannerSchema.parse(bannerData);

    // Upload image to R2
    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const fileKey = generateFileKey(imageFile.name, "banners");
    const imageUrl = await uploadToR2(buffer, fileKey, imageFile.type);

    // Create banner in database
    const banner = await prisma.banner.create({
      data: {
        title: validated.title,
        description: validated.description,
        imageUrl,
        linkUrl: validated.linkUrl || null,
        status: validated.status,
        orderIndex: validated.orderIndex,
        startDate: validated.startDate ? new Date(validated.startDate) : null,
        endDate: validated.endDate ? new Date(validated.endDate) : null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Banner created successfully",
      data: banner,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation error",
          details: error.message,
        },
        { status: 400 }
      );
    }

    console.error("Error creating banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create banner" },
      { status: 500 }
    );
  }
}
