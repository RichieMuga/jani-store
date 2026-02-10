"use client";

import { useState, useEffect, useRef } from "react";
import CategoryFilter from "@/app/common/dropdowns/category-filter-dropdown";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Search, ChevronRight, Tag } from "lucide-react";

interface SearchWebNavbarProps {
  onSearchClick?: (query: string, categoryName?: string) => void;
}

export default function SearchWebNavbar({
  onSearchClick,
}: SearchWebNavbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryName, setSelectedCategoryName] = useState("all");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [showDropdown, setShowDropdown] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      performSearch();
    } else {
      setShowDropdown(false);
      setProducts([]);
      setCategories([]);
    }
  }, [debouncedQuery, selectedCategoryName]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const performSearch = async () => {
    if (debouncedQuery.trim().length < 2) {
      setShowDropdown(false);
      return;
    }

    setIsLoading(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "";

      if (selectedCategoryName !== "all") {
        // Search within specific category
        const encodedCategory = encodeURIComponent(
          selectedCategoryName.toLowerCase(),
        );
        let url = `${baseUrl}/api/categories/${encodedCategory}/products?limit=5`;

        if (debouncedQuery.trim()) {
          url += `&q=${encodeURIComponent(debouncedQuery)}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error("Search failed");

        const data = await response.json();
        setProducts(data.data || []);
        setCategories([]);
      } else {
        // Search all categories - call your existing search endpoint
        // Using the same params as your useUnifiedSearch hook
        const url = `${baseUrl}/api/products?productName=${encodeURIComponent(debouncedQuery)}&limit=5`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Search failed");

        const data = await response.json();
        setProducts(data.data || data.products || []);

        // Also search categories
        const catUrl = `${baseUrl}/api/categories?search=${encodeURIComponent(debouncedQuery)}&limit=3`;
        const catResponse = await fetch(catUrl);
        const catData = await catResponse.json();
        setCategories(catData.data || []);
      }

      setShowDropdown(true);
    } catch (error) {
      console.error("Search error:", error);
      setProducts([]);
      setCategories([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim() && selectedCategoryName === "all") return;
    setShowDropdown(false);

    if (onSearchClick) {
      onSearchClick(
        searchQuery,
        selectedCategoryName !== "all" ? selectedCategoryName : undefined,
      );
    } else {
      if (selectedCategoryName !== "all") {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("q", searchQuery);
        router.push(
          `/products/${encodeURIComponent(selectedCategoryName.toLowerCase())}${params.toString() ? `?${params.toString()}` : ""}`,
        );
      } else {
        const params = new URLSearchParams();
        params.set("q", searchQuery);
        router.push(`/search?${params.toString()}`);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleProductClick = () => {
    setShowDropdown(false);
    setSearchQuery("");
    setProducts([]);
    setCategories([]);
  };

  const handleCategoryChange = (categoryName: string, categoryId: string) => {
    setSelectedCategoryName(categoryName);
    setSelectedCategoryId(categoryId);
    if (debouncedQuery.trim().length >= 2) {
      setTimeout(() => performSearch(), 0);
    }
  };

  const hasResults = products.length > 0 || categories.length > 0;

  return (
    <>
      <div className="h-px bg-gray-200" />
      <div className="flex justify-center py-2 px-4">
        <div className="relative w-full max-w-3xl" ref={searchContainerRef}>
          <div className="flex">
            <CategoryFilter
              onCategoryChange={handleCategoryChange}
              className="rounded-r-none"
            />
            <input
              type="text"
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => {
                if (
                  debouncedQuery.trim().length >= 2 &&
                  (products.length > 0 || categories.length > 0 || isLoading)
                ) {
                  setShowDropdown(true);
                }
              }}
              className="flex-1 border-2 border-primaryGreen rounded-none p-3 text-sm placeholder-black placeholder-opacity-60 focus:outline-none focus:ring-2 focus:ring-primaryGreen focus:border-transparent"
            />
            <button
              onClick={handleSearch}
              disabled={
                isLoading ||
                (!searchQuery.trim() && selectedCategoryName === "all")
              }
              className="bg-primaryGreen text-white px-6 py-3 rounded-e-md disabled:opacity-90 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </button>
          </div>

          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-[80vh] overflow-y-auto">
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primaryGreen" />
                </div>
              ) : hasResults ? (
                <>
                  {/* CATEGORIES SECTION - Only show for "All Categories" */}
                  {selectedCategoryName === "all" && categories.length > 0 && (
                    <div className="border-b border-gray-100">
                      <div className="px-3 py-2 bg-gray-50">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          Categories
                        </span>
                      </div>
                      {categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/products/${encodeURIComponent(category.name.toLowerCase())}`}
                          onClick={handleProductClick}
                        >
                          <div className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 border-gray-100">
                            <div className="w-10 h-10 flex-shrink-0 bg-primaryGreen/10 rounded-full flex items-center justify-center">
                              <Tag className="h-5 w-5 text-primaryGreen" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm text-gray-900 truncate">
                                {category.name}
                              </h4>
                              <p className="text-xs text-gray-500">
                                {category._count?.products || 0} products
                              </p>
                            </div>
                            <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Show category context when searching within specific category */}
                  {selectedCategoryName !== "all" && products.length > 0 && (
                    <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Results in {selectedCategoryName}
                        {debouncedQuery && ` for "${debouncedQuery}"`}
                      </span>
                    </div>
                  )}

                  {/* PRODUCTS SECTION */}
                  {products.length > 0 && (
                    <div>
                      {selectedCategoryName === "all" && (
                        <div className="px-3 py-2 bg-gray-50">
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            Products
                          </span>
                        </div>
                      )}
                      {products.map((product) => {
                        const coverImage =
                          product.images?.find((img: any) => img.isCover) ||
                          product.images?.[0];

                        return (
                          <Link
                            key={product.id}
                            href={`/products/${encodeURIComponent(product.category?.name?.toLowerCase() || selectedCategoryName.toLowerCase())}/${product.id}`}
                            onClick={handleProductClick}
                          >
                            <div className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 border-gray-100">
                              <div className="w-16 h-16 flex-shrink-0 bg-gray-100 rounded overflow-hidden relative">
                                {coverImage ? (
                                  <Image
                                    src={coverImage.imageUrl}
                                    alt={product.productName}
                                    fill
                                    className="object-cover"
                                    sizes="64px"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <Tag className="h-6 w-6" />
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm text-gray-900 truncate">
                                  {product.productName}
                                </h4>
                                <p className="text-xs text-gray-500 truncate mt-0.5">
                                  {product.description}
                                </p>
                                <div className="flex items-center justify-between mt-1">
                                  <span className="text-sm font-semibold text-primaryGreen">
                                    KES{" "}
                                    {parseFloat(product.price).toLocaleString()}
                                  </span>
                                  {product.stockQuantity > 0 ? (
                                    <span className="text-xs text-gray-500">
                                      In stock
                                    </span>
                                  ) : (
                                    <span className="text-xs text-red-500">
                                      Out of stock
                                    </span>
                                  )}
                                </div>
                              </div>

                              <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  <button
                    onClick={handleSearch}
                    className="w-full p-3 text-center text-sm font-medium text-primaryGreen hover:bg-gray-50 border-t transition-colors"
                  >
                    See all results
                    {debouncedQuery && ` for "${debouncedQuery}"`}
                    {selectedCategoryName !== "all" && (
                      <span className="text-gray-500">
                        {" "}
                        in {selectedCategoryName}
                      </span>
                    )}
                  </button>
                </>
              ) : (
                <div className="p-8 text-center">
                  <Search className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-500">
                    No results found
                    {debouncedQuery && ` for "${debouncedQuery}"`}
                    {selectedCategoryName !== "all" && (
                      <span> in {selectedCategoryName}</span>
                    )}
                  </p>
                  {selectedCategoryName !== "all" && (
                    <button
                      onClick={() => {
                        setSelectedCategoryName("all");
                        setSelectedCategoryId("all");
                        setTimeout(() => performSearch(), 0);
                      }}
                      className="mt-2 text-sm text-primaryGreen hover:underline"
                    >
                      Search in all categories
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
