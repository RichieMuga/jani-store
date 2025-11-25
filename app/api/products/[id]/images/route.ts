import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireRole } from "@/lib/backend/auth-middleware";
import { uploadToR2, generateFileKey } from "@/lib/backend/r2-client";
import { z } from "zod";

const updateImageOrderSchema = z.object({
  imageOrders: z.array(
    z.object({
      imageId: z.string(),
      orderIndex: z.number().int().min(0),
    })
  ),
});

/**
 * POST /api/products/[id]/images
 * Add new images to an existing product
 * 
 * Content-Type: multipart/form-data
 * 
 * Form Data:
 * - image_0, image_1, ... image_N: File objects (new product images)
 * - caption_0, caption_1, ... caption_N: string (optional captions)
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Parse form data
    const formData = await req.formData();
    const imageFiles: File[] = [];
    const imageCaptions: string[] = [];

    // Collect all image files
    let imageIndex = 0;
    while (formData.has(`image_${imageIndex}`)) {
      const file = formData.get(`image_${imageIndex}`) as File;
      const caption = formData.get(`caption_${imageIndex}`) as string;

      if (file) {
        imageFiles.push(file);
        imageCaptions.push(caption || "");
      }
      imageIndex++;
    }

    if (imageFiles.length === 0) {
      return NextResponse.json(
        { success: false, error: "No images provided" },
        { status: 400 }
      );
    }

    // Get the current max order index
    const maxOrderIndex = product.images.reduce(
      (max, img) => Math.max(max, img.orderIndex),
      -1
    );

    // Upload new images to R2
    const uploadedImages: Array<{
      imageUrl: string;
      caption: string;
      orderIndex: number;
      isCover: boolean;
    }> = [];

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileKey = generateFileKey(file.name, `products/${product.storeId}`);

      const imageUrl = await uploadToR2(buffer, fileKey, file.type);

      uploadedImages.push({
        imageUrl,
        caption: imageCaptions[i],
        orderIndex: maxOrderIndex + i + 1,
        isCover: false,
      });
    }

    // Add images to product
    await prisma.image.createMany({
      data: uploadedImages.map((img) => ({
        ...img,
        productId: params.id,
      })),
    });

    // Fetch updated product
    const updatedProduct = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: {
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Images added successfully",
      data: updatedProduct,
    });
  } catch (error) {
    console.error("Error adding images:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add images" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/products/[id]/images
 * Update image order for a product
 * 
 * Body: {
 *   imageOrders: [
 *     { imageId: string, orderIndex: number },
 *     ...
 *   ]
 * }
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();
    const validated = updateImageOrderSchema.parse(body);

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: params.id },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Update image orders in a transaction
    await prisma.$transaction(
      validated.imageOrders.map(({ imageId, orderIndex }) =>
        prisma.image.update({
          where: { id: imageId, productId: params.id },
          data: { orderIndex },
        })
      )
    );

    // Fetch updated product
    const updatedProduct = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: {
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Image order updated successfully",
      data: updatedProduct,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 }
      );
    }

    console.error("Error updating image order:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update image order" },
      { status: 500 }
    );
  }
}
