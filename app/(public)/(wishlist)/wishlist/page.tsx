"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, Home, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import ProductCard from "@/app/common/cards/productCard";

type WishlistProduct = {
  id: string;
  productName: string;
  price: string;
  description: string;
  stockQuantity: number;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  brand: {
    id: string;
    name: string;
    logo: string;
  } | null;
  images: Array<{
    id: string;
    imageUrl: string;
    caption: string;
    isCover: boolean;
  }>;
  rating?: number;
  reviewCount?: number;
};

type WishlistItem = {
  id: string;
  product: WishlistProduct;
  addedAt: string;
};

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { toast } = useToast();
  const itemsPerPage = 12;

  // Fetch wishlist items
  useEffect(() => {
    fetchWishlistItems(currentPage);
  }, [currentPage]);

  const fetchWishlistItems = async (page: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "";
      const response = await fetch(
        `${baseUrl}/api/wishlists?page=${page}&limit=${itemsPerPage}`,
        {
          credentials: "include",
        },
      );

      if (!response.ok) {
        if (response.status === 401) {
          setError("Please log in to view your wishlist");
        } else {
          throw new Error(`Failed to fetch wishlist: ${response.status}`);
        }
        setWishlistItems([]);
        return;
      }

      const data = await response.json();
      const items = Array.isArray(data.data) ? data.data : [];
      const total = data.pagination?.total || 0;
      const pages = data.pagination?.pages || 1;

      setWishlistItems(items);
      setTotalItems(total);
      setTotalPages(pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load wishlist");
      setWishlistItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (
    e: React.MouseEvent,
    wishlistItemId: string,
  ) => {
    e.preventDefault();
    setRemovingId(wishlistItemId);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "";
      const response = await fetch(
        `${baseUrl}/api/wishlists/${wishlistItemId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to remove from wishlist");
      }

      // Refresh the current page to reflect the deletion
      fetchWishlistItems(currentPage);

      toast({
        title: "Removed from wishlist",
        description: "Item has been removed from your wishlist.",
      });
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to remove item",
        variant: "destructive",
      });
    } finally {
      setRemovingId(null);
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  // Helper function to get product image
  const getProductImage = (product: WishlistProduct): string => {
    const coverImage = product.images?.find((img) => img.isCover);
    return (
      coverImage?.imageUrl ||
      product.images?.[0]?.imageUrl ||
      "/placeholder.svg"
    );
  };

  // Helper function to get original price
  const getOriginalPrice = (price: string): number => {
    const actualPrice = parseFloat(price);
    return Math.round(actualPrice * 1.2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryGreen"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 py-6 lg:px-6 xl:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Home className="h-4 w-4" />
          <span>/</span>
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">My Wishlist</span>
        </div>

        {/* Wishlist Header */}
        <div className="mb-6 bg-primaryGreen text-white rounded-lg p-6">
          <h1 className="text-3xl font-bold text-balance mb-2">My Wishlist</h1>
          <p className="text-white/90">
            {totalItems} item{totalItems !== 1 ? "s" : ""} saved
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {totalItems === 0 && !error ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 bg-muted/50 rounded-lg">
            <Heart className="h-16 w-16 text-muted-foreground mb-4 opacity-30" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-muted-foreground text-center mb-6 max-w-sm">
              Start adding your favorite items to your wishlist by clicking the
              heart icon on product cards.
            </p>
            <Link href="/">
              <Button>Continue Shopping</Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Products Count */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {wishlistItems.length} of {totalItems} product
                {totalItems !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
              {wishlistItems.map((item) => {
                const product = item.product;

                return (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.productName}
                    image={getProductImage(product)}
                    priceFrom={getOriginalPrice(product.price)}
                    priceActual={parseFloat(product.price)}
                    category={product.category.slug}
                    brand={product.brand?.name}
                    rating={product.rating}
                    reviewCount={product.reviewCount}
                    inStock={product.stockQuantity > 0}
                    isWishlisted={true}
                  />
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
                <div className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  {getPageNumbers().map((page, index) => (
                    <Button
                      key={index}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => typeof page === "number" && goToPage(page)}
                      disabled={page === "..."}
                    >
                      {page}
                    </Button>
                  ))}

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <div className="text-sm text-muted-foreground">
                  {totalItems} total items
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
