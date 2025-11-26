import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth, requireRole } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const addFeatureSchema = z.object({
  featureName: z.string().min(1, "Feature name is required").max(100, "Feature name too long"),
  featureValue: z.string().min(1, "Feature value is required").max(1000, "Feature value too long"),
});

const updateFeatureSchema = z.object({
  featureValue: z.string().min(1, "Feature value is required").max(1000, "Feature value too long"),
});

const bulkAddFeaturesSchema = z.object({
  features: z.array(
    z.object({
      featureName: z.string().min(1).max(100),
      featureValue: z.string().min(1).max(1000),
    })
  ).min(1, "At least one feature is required"),
});

/**
 * GET /api/products/[id]/features
 * Get all features for a product
 * 
 * Returns an array of product features (specifications/attributes)
 * Examples: Screen Size, Material, Battery Capacity, etc.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const features = await prisma.productFeatureMapping.findMany({
      where: { productId: params.id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: features,
      count: features.length,
    });
  } catch (error) {
    console.error("Error fetching product features:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch product features" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products/[id]/features
 * Add feature(s) to a product
 * 
 * Can add a single feature or multiple features at once
 * 
 * Single feature body:
 * {
 *   "featureName": "Screen Size",
 *   "featureValue": "6.7 inches"
 * }
 * 
 * Multiple features body:
 * {
 *   "features": [
 *     { "featureName": "Screen Size", "featureValue": "6.7 inches" },
 *     { "featureName": "Battery", "featureValue": "5000mAh" }
 *   ]
 * }
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const body = await req.json();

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

    // Check if it's a bulk add or single add
    if (body.features && Array.isArray(body.features)) {
      // Bulk add features
      const validated = bulkAddFeaturesSchema.parse(body);

      // Check for duplicate feature names in the request
      const featureNames = validated.features.map(f => f.featureName);
      const duplicates = featureNames.filter((name, index) => featureNames.indexOf(name) !== index);

      if (duplicates.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: "Duplicate feature names in request",
            duplicates: Array.from(new Set(duplicates))
          },
          { status: 400 }
        );
      }

      // Check if any features already exist
      const existingFeatures = await prisma.productFeatureMapping.findMany({
        where: {
          productId: params.id,
          featureName: {
            in: featureNames,
          },
        },
      });

      if (existingFeatures.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: "Some features already exist for this product",
            existing: existingFeatures.map(f => f.featureName),
          },
          { status: 409 }
        );
      }

      // Create all features
      const createdFeatures = await prisma.productFeatureMapping.createMany({
        data: validated.features.map(feature => ({
          productId: params.id,
          featureName: feature.featureName,
          featureValue: feature.featureValue,
        })),
      });

      // Fetch the created features to return them
      const features = await prisma.productFeatureMapping.findMany({
        where: {
          productId: params.id,
          featureName: {
            in: featureNames,
          },
        },
      });

      return NextResponse.json(
        {
          success: true,
          message: `${createdFeatures.count} features added successfully`,
          data: features,
        },
        { status: 201 }
      );
    } else {
      // Single feature add
      const validated = addFeatureSchema.parse(body);

      // Create feature mapping
      const feature = await prisma.productFeatureMapping.create({
        data: {
          productId: params.id,
          featureName: validated.featureName,
          featureValue: validated.featureValue,
        },
      });

      return NextResponse.json(
        {
          success: true,
          message: "Feature added to product successfully",
          data: feature,
        },
        { status: 201 }
      );
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 }
      );
    }

    // Handle unique constraint violation
    if ((error as any).code === "P2002") {
      return NextResponse.json(
        { success: false, error: "A feature with this name already exists for the product" },
        { status: 409 }
      );
    }

    console.error("Error adding feature to product:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add feature to product" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/products/[id]/features?featureName=xxx
 * Update a feature value for a product
 * 
 * Query Parameters:
 * - featureName: string (feature name - URL encoded if contains special characters)
 * 
 * Body:
 * {
 *   "featureValue": "Updated value"
 * }
 * 
 * Note: You cannot change the feature name itself. 
 * To rename, delete the old feature and create a new one.
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const featureName = searchParams.get("featureName");

    if (!featureName) {
      return NextResponse.json(
        { success: false, error: "Feature name is required as a query parameter" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const validated = updateFeatureSchema.parse(body);

    // Update feature mapping
    const feature = await prisma.productFeatureMapping.update({
      where: {
        productId_featureName: {
          productId: params.id,
          featureName: decodeURIComponent(featureName),
        },
      },
      data: {
        featureValue: validated.featureValue,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Feature updated successfully",
      data: feature,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.message },
        { status: 400 }
      );
    }

    if ((error as any).code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Feature not found for this product" },
        { status: 404 }
      );
    }

    console.error("Error updating feature:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update feature" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products/[id]/features?featureName=xxx
 * Remove a feature from a product
 * 
 * Query Parameters:
 * - featureName: string (feature name - URL encoded if contains special characters)
 * 
 * You can also delete all features at once:
 * DELETE /api/products/[id]/features?all=true
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await requireRole(req, ["ADMIN"]);
  if (authCheck instanceof NextResponse) return authCheck;

  try {
    const { searchParams } = new URL(req.url);
    const featureName = searchParams.get("featureName");
    const deleteAll = searchParams.get("all") === "true";

    if (deleteAll) {
      // Delete all features for this product
      const result = await prisma.productFeatureMapping.deleteMany({
        where: {
          productId: params.id,
        },
      });

      return NextResponse.json({
        success: true,
        message: `${result.count} features removed from product successfully`,
      });
    }

    if (!featureName) {
      return NextResponse.json(
        {
          success: false,
          error: "Feature name is required as a query parameter, or use ?all=true to delete all features"
        },
        { status: 400 }
      );
    }

    await prisma.productFeatureMapping.delete({
      where: {
        productId_featureName: {
          productId: params.id,
          featureName: decodeURIComponent(featureName),
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Feature removed from product successfully",
    });
  } catch (error) {
    if ((error as any).code === "P2025") {
      return NextResponse.json(
        { success: false, error: "Feature not found for this product" },
        { status: 404 }
      );
    }

    console.error("Error removing feature:", error);
    return NextResponse.json(
      { success: false, error: "Failed to remove feature" },
      { status: 500 }
    );
  }
}
