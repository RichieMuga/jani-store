import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import {
  uploadToR2,
  deleteFromR2,
  generateFileKey,
} from "@/lib/backend/r2-client";
import { z } from "zod";

// Validation schema for creating products
const createProductSchema = z.object({
  storeId: z.string().min(1, "Store ID is required"),
  productName: z.string().min(1, "Product name is required"),
  price: z.number().positive("Price must be positive"),
  categoryId: z.string().min(1, "Category ID is required"),
  description: z.string().optional().nullable(),
  isDigital: z.boolean().default(false),
  SKU: z.string().optional().nullable(),
  stockQuantity: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(10),
  brandId: z.string().optional(),
});

/**
 * GET /api/products
 * Get all products with filtering and pagination
 *
 * Query Parameters:
 * - page: number (default: 1)
 * - limit: number (default: 10)
 * - storeId: string (filter by store)
 * - categoryId: string (filter by category)
 * - brandId: string (filter by brand)
 * - search: string (search in name, description, SKU)
 * - isDigital: boolean (filter by digital/physical)
 * - inStock: boolean (filter by stock availability)
 * - minPrice: number (filter by minimum price)
 * - maxPrice: number (filter by maximum price)
 * - sortBy: string (createdAt|price|productName|stockQuantity)
 * - sortOrder: string (asc|desc, default: desc)
 *
 * @returns Paginated list of products with store, category, brand, and images
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const storeId = searchParams.get("storeId");
    const categoryId = searchParams.get("categoryId");
    const brandId = searchParams.get("brandId");
    const search = searchParams.get("search");
    const isDigital = searchParams.get("isDigital");
    const inStock = searchParams.get("inStock");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    const skip = (page - 1) * limit;

    // Soft auth check - never block unauthenticated users on GET
    const authCheck = await requireAuth(req);
    const userId =
      authCheck instanceof NextResponse ? null : (authCheck.user?.id ?? null);

    // Build where clause
    const where: any = {};

    if (storeId) where.storeId = storeId;
    if (categoryId) where.categoryId = categoryId;
    if (brandId) where.brandId = brandId;
    if (isDigital) where.isDigital = isDigital === "true";
    if (inStock === "true") where.stockQuantity = { gt: 0 };

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (search) {
      where.OR = [
        { productName: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { SKU: { contains: search, mode: "insensitive" } },
      ];
    }

    // Build orderBy clause
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          store: {
            select: {
              id: true,
              storeName: true,
              location: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          brand: {
            select: {
              id: true,
              name: true,
              logo: true,
            },
          },
          images: {
            orderBy: { orderIndex: "asc" },
          },
          productColorMapping: {
            include: { color: true },
          },
          productSizeMapping: {
            include: { size: true },
          },
          productFeatureMapping: true,
          _count: {
            select: {
              orderItems: true,
              cartItems: true,
              wishlist: true,
            },
          },
          // Only join wishlist table if user is authenticated
          wishlist: userId
            ? { where: { userId }, select: { id: true } }
            : false,
        },
      }),
      prisma.product.count({ where }),
    ]);

    // Attach isWishlisted and strip the raw wishlist array from response
    const productsWithWishlist = products.map(({ wishlist, ...product }) => ({
      ...product,
      isWishlisted: userId ? (wishlist?.length ?? 0) > 0 : false,
    }));

    return NextResponse.json({
      success: true,
      data: productsWithWishlist,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch products" },
      { status: 500 },
    );
  }
}

/**
 * POST /api/products
 * Create a new product with images
 *
 * Content-Type: multipart/form-data
 *
 * Form Data:
 * - data: JSON string containing product data (see createProductSchema)
 * - coverImageIndex: number (index of the cover image, default: 0)
 * - image_0, image_1, ... image_N: File objects (product images)
 * - caption_0, caption_1, ... caption_N: string (optional captions for images)
 *
 * Required role: ADMIN
 *
 * @returns Created product with images
 */
export async function POST(req: NextRequest) {
  const authCheck = await requireRole(req, ["ADMIN", "SELLER"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    // Parse multipart form data
    const formData = await req.formData();

    // Extract product data
    const productDataStr = formData.get("data") as string;
    if (!productDataStr) {
      return NextResponse.json(
        { success: false, error: "Product data is required" },
        { status: 400 },
      );
    }

    const productData = JSON.parse(productDataStr);
    const validated = createProductSchema.parse(productData);

    // Extract image files
    const imageFiles: File[] = [];
    const imageCaptions: string[] = [];
    const coverImageIndex = parseInt(
      (formData.get("coverImageIndex") as string) || "0",
    );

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

    // Verify store exists
    const store = await prisma.store.findUnique({
      where: { id: validated.storeId },
    });

    if (!store) {
      return NextResponse.json(
        { success: false, error: "Store not found" },
        { status: 404 },
      );
    }

    // Upload images to R2
    const uploadedImages: Array<{
      imageUrl: string;
      caption: string;
      orderIndex: number;
      isCover: boolean;
    }> = [];

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileKey = generateFileKey(
        file.name,
        `products/${validated.storeId}`,
      );

      const imageUrl = await uploadToR2(buffer, fileKey, file.type);

      uploadedImages.push({
        imageUrl,
        caption: imageCaptions[i],
        orderIndex: i,
        isCover: i === coverImageIndex,
      });
    }

    // Create product with images in a transaction
    const product = await prisma.product.create({
      data: {
        ...validated,
        images: {
          create: uploadedImages,
        },
      },
      include: {
        images: true,
        store: {
          select: {
            id: true,
            storeName: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        brand: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        data: product,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error(
        "Zod validation errors:",
        JSON.stringify(error.message, null, 2),
      );
      return NextResponse.json(
        {
          success: false,
          error: "Validation error",
          details: error.message, // Send full error details
        },
        { status: 400 },
      );
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 },
      );
    }

    console.error("Error creating product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product" },
      { status: 500 },
    );
  }
}
