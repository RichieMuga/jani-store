import { GreenBackgroundTitle } from "@/app/common/titles/greenBackground";
import ProductCard from "@/app/common/cards/productCard";
import { ClientCarousel } from "@/app/common/carousels/clientCarousel";
import { cookies, headers } from "next/headers";

type ProductImage = {
  id: string;
  imageUrl: string;
  isCover: boolean;
  orderIndex: number;
};

type Product = {
  id: string;
  productName: string;
  price: string;
  description: string;
  stockQuantity: number;
  images: ProductImage[];
  category: {
    slug: string;
  };
  brand?: {
    name: string;
  } | null;
  _count: {
    orderItems: number;
  };
};

type ApiResponse = {
  success: boolean;
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type WishlistResponse = {
  data: Array<{ productId: string }>;
  pagination: {
    total: number;
    totalPages: number;
  };
};

async function getProducts(): Promise<Product[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

    // ISR cache is fine here - no user data
    const res = await fetch(`${apiUrl}/api/products?page=1&limit=10`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) throw new Error("Failed to fetch products");

    const data: ApiResponse = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}

async function getWishlistedIds(): Promise<Set<string>> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

    // Forward cookies so the API can authenticate the request
    const cookieStore = await cookies();
    const headersList = await headers();

    // Fetch all wishlisted IDs - only grab what we need
    // If the user has a huge wishlist, add limit=999 or create a dedicated ?idsOnly endpoint
    const res = await fetch(`${apiUrl}/api/wishlists?page=1&limit=999`, {
      cache: "no-store", // always fresh - user specific
      headers: {
        Cookie: cookieStore.toString(),
        // Forward any auth headers (e.g. bearer token) if your auth uses headers
        Authorization: headersList.get("authorization") ?? "",
      },
    });

    // If unauthenticated just return empty set - no wishlists for guests
    if (res.status === 401 || !res.ok) return new Set();

    const data: WishlistResponse = await res.json();

    // Build a Set for O(1) lookups instead of O(n) array.includes()
    return new Set(data.data.map((item) => item.productId));
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return new Set();
  }
}

export default async function TopDeals() {
  // Fetch both in parallel
  const [products, wishlistedIds] = await Promise.all([
    getProducts(),
    getWishlistedIds(),
  ]);

  const getCoverImage = (images: ProductImage[]) => {
    const coverImage = images.find((img) => img.isCover);
    return coverImage?.imageUrl || images[0]?.imageUrl || "/placeholder.svg";
  };

  const calculateOriginalPrice = (currentPrice: string) => {
    const price = parseFloat(currentPrice);
    return Math.round(price * 1.2);
  };

  if (products.length === 0) {
    return (
      <>
        <GreenBackgroundTitle title="Top deals today" link="/topDeals" />
        <div className="py-4 px-2">
          <p className="text-center text-muted-foreground">
            No products available at the moment.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <GreenBackgroundTitle title="Top deals today" link="/topDeals" />
      <div className="py-4 px-2">
        <ClientCarousel>
          {products.map((product) => (
            <div key={product.id} className="min-w-0">
              <ProductCard
                image={getCoverImage(product.images)}
                name={product.productName}
                priceActual={parseFloat(product.price)}
                priceFrom={calculateOriginalPrice(product.price)}
                id={product.id}
                category={product.category.slug}
                brand={product.brand?.name}
                inStock={product.stockQuantity > 0}
                rating={product._count.orderItems < 0 ? 4.5 : undefined}
                reviewCount={
                  product._count.orderItems > 0
                    ? product._count.orderItems
                    : undefined
                }
                isWishlisted={wishlistedIds.has(product.id)} // O(1) lookup
              />
            </div>
          ))}
        </ClientCarousel>
      </div>
      <a
        href="/topDeals"
        className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer"
      >
        See More
      </a>
    </>
  );
}
