import { headers } from "next/headers";
import { Metadata } from "next";
import WebProductView from "@/app/common/product/web-product-view";
import MobileProductView from "@/app/common/product/mobile-product-view";
import { ProductData } from "@/app/types/product";

type ProductImage = {
  id: string;
  imageUrl: string;
  caption: string;
  orderIndex: number;
  isCover: boolean;
};

type ProductColor = {
  id: string;
  colorName: string;
  colorHex: string;
  unitsAvailable: number;
};

type ProductSize = {
  id: string;
  sizeName: string;
  unitsAvailable: number;
};

type ProductFeature = {
  id: string;
  featureName: string;
  featureValue: string;
};

type Product = {
  id: string;
  productName: string;
  price: string;
  description: string;
  stockQuantity: number;
  SKU: string | null;
  store: {
    id: string;
    storeName: string;
    location: string;
    contactInfo: string;
    description: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  brand: {
    name: string;
  } | null;
  images: ProductImage[];
  productColorMapping: Array<{
    color: ProductColor;
    unitsAvailable: number;
  }>;
  productSizeMapping: Array<{
    size: ProductSize;
    unitsAvailable: number;
  }>;
  productFeatureMapping: ProductFeature[];
  _count: {
    orderItems: number;
    cartItems: number;
    wishlist: number;
  };
};

type ApiResponse = {
  success: boolean;
  data: Product;
};

// Generate metadata for SEO
export async function generateMetadata({
  params,
}: {
  params: { id: string; category: string };
}): Promise<Metadata> {
  const product = await getProduct(params.id);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const coverImage =
    product.images.find((img) => img.isCover)?.imageUrl ||
    product.images[0]?.imageUrl;

  return {
    title: `${product.productName} | ${product.store.storeName}`,
    description: product.description,
    openGraph: {
      title: product.productName,
      description: product.description,
      images: coverImage ? [`https://${coverImage}`] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.productName,
      description: product.description,
      images: coverImage ? [`https://${coverImage}`] : [],
    },
  };
}

async function getProduct(id: string): Promise<Product | null> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    const res = await fetch(`${apiUrl}/api/products/${id}`, {
      next: { revalidate: 60 }, // ISR - revalidate every 60 seconds
    });

    if (!res.ok) {
      throw new Error("Failed to fetch product");
    }

    const data: ApiResponse = await res.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

export default async function ProductPage({
  params,
}: {
  params: { id: string; category: string };
}) {
  const product = await getProduct(params.id);
  const headersList = headers();
  const userAgent = headersList.get("user-agent") || "";
  const isMobileDevice =
    /Mobi|Android|iPhone|iPad|iPod|BlackBerry|Windows Phone|Opera Mini|IEMobile|Mobile/i.test(
      userAgent,
    );

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">Product Not Found</h1>
        <p className="mt-4">
          The product you&apos;re looking for doesn&apos;t exist or has been
          removed.
        </p>
      </div>
    );
  }

  // Transform API data to component format
  const productData: ProductData = {
    id: product.id,
    name: product.productName,
    price: parseFloat(product.price),
    description: product.description,
    images: product.images
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((img) => {
        const url = `${img.imageUrl}`;
        console.log("Processing image:", url); // Debug log
        return url;
      }),
    colors: product.productColorMapping.map((mapping) => ({
      id: mapping.color.id,
      name: mapping.color.colorName,
      hex: mapping.color.colorHex,
      available: mapping.unitsAvailable,
    })),
    sizes: product.productSizeMapping.map((mapping) => ({
      id: mapping.size.id,
      name: mapping.size.sizeName,
      available: mapping.unitsAvailable,
    })),
    features: product.productFeatureMapping.map((feature) => ({
      feature: feature.featureName,
      specification: feature.featureValue,
    })),
    store: {
      name: product.store.storeName,
      location: product.store.location,
      contact: product.store.contactInfo,
    },
    brand: product.brand?.name,
    stockQuantity: product.stockQuantity,
    inStock: product.stockQuantity > 0,
    rating: product._count.orderItems > 0 ? 4.5 : undefined,
    reviewCount: product._count.orderItems,
  };

  return (
    <div>
      {isMobileDevice ? (
        <MobileProductView product={productData} />
      ) : (
        <WebProductView product={productData} />
      )}
    </div>
  );
}
