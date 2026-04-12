"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Loader2, Search, ChevronRight, Tag } from "lucide-react";

interface MobileSearchBarComponentProps {
  onSearchClick?: (query: string) => void;
}

export default function MobileSearchBarComponent({
  onSearchClick,
}: MobileSearchBarComponentProps) {
  const [searchQuery, setSearchQuery] = useState("");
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
  }, [debouncedQuery]);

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

      // Use the same endpoint as web - search products by productName
      const url = `${baseUrl}/api/products?productName=${encodeURIComponent(debouncedQuery)}&limit=6`;

      const response = await fetch(url);
      if (!response.ok) throw new Error("Search failed");

      const data = await response.json();
      setProducts(data.data || data.products || []);

      // Also search categories
      const catUrl = `${baseUrl}/api/categories?search=${encodeURIComponent(debouncedQuery)}&limit=3`;
      const catResponse = await fetch(catUrl);
      const catData = await catResponse.json();
      setCategories(catData.data || []);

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
    if (!searchQuery.trim()) return;
    setShowDropdown(false);
    if (onSearchClick) onSearchClick(searchQuery);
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

  const hasResults = categories.length > 0 || products.length > 0;

  return (
    <>
      <div className="h-px bg-gray-200" />
      <div className="flex justify-center py-2 px-2">
        <div className="relative w-full" ref={searchContainerRef}>
          <div className="flex">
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
              className="w-11/12 border-2 border-primaryGreen rounded-s-md p-3 text-sm placeholder-black placeholder-opacity-60 focus:outline-none focus:ring-2 focus:ring-primaryGreen focus:border-transparent"
            />
            <button
              onClick={handleSearch}
              disabled={isLoading || !searchQuery.trim()}
              className="bg-primaryGreen text-white p-3 rounded-e-md disabled:opacity-50 disabled:cursor-not-allowed active:bg-green-600 transition-colors"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </button>
          </div>

          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-[70vh] overflow-y-auto">
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primaryGreen" />
                </div>
              ) : hasResults ? (
                <>
                  {categories.length > 0 && (
                    <div className="border-b border-gray-100">
                      <div className="px-3 py-2 bg-gray-50 flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          Categories
                        </span>
                        <span className="text-xs text-primaryGreen font-medium">
                          {categories.length} found
                        </span>
                      </div>
                      <div className="max-h-32 overflow-y-auto">
                        {categories.map((category) => (
                          <Link
                            key={category.id}
                            href={`/products/${encodeURIComponent(category.name.toLowerCase())}`}
                            onClick={handleProductClick}
                          >
                            <div className="flex items-center gap-3 p-3 active:bg-gray-100 border-b last:border-b-0 border-gray-50">
                              <div className="w-8 h-8 flex-shrink-0 bg-primaryGreen/10 rounded-full flex items-center justify-center">
                                <Tag className="h-4 w-4 text-primaryGreen" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm text-gray-900 truncate">
                                  {category.name}
                                </h4>
                                <p className="text-xs text-gray-500">
                                  {category._count?.products || 0} products
                                </p>
                              </div>
                              <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {products.length > 0 && (
                    <div>
                      <div className="px-3 py-2 bg-gray-50 flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          Products
                        </span>
                        <span className="text-xs text-primaryGreen font-medium">
                          {products.length} found
                        </span>
                      </div>
                      {products.map((product) => {
                        const coverImage =
                          product.images?.find((img: any) => img.isCover) ||
                          product.images?.[0];

                        return (
                          <Link
                            key={product.id}
                            href={`/products/${encodeURIComponent(product.category?.name?.toLowerCase())}/${product.id}`}
                            onClick={handleProductClick}
                          >
                            <div className="flex items-center gap-3 p-3 active:bg-gray-100 border-b last:border-b-0 border-gray-50">
                              <div className="w-14 h-14 flex-shrink-0 bg-gray-100 rounded overflow-hidden relative">
                                {coverImage ? (
                                  <Image
                                    src={coverImage.imageUrl}
                                    alt={product.productName}
                                    fill
                                    className="object-cover"
                                    sizes="56px"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <Tag className="h-5 w-5" />
                                  </div>
                                )}
                                {product.stockQuantity === 0 && (
                                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                    <span className="text-white text-[10px] font-semibold">
                                      Out
                                    </span>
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
                                      {product.stockQuantity} left
                                    </span>
                                  ) : (
                                    <span className="text-xs text-red-500">
                                      Out of stock
                                    </span>
                                  )}
                                </div>
                              </div>

                              <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  <button
                    onClick={handleSearch}
                    className="w-full p-3 text-center text-sm font-medium text-primaryGreen active:bg-gray-100 border-t transition-colors"
                  >
                    See all results for &apos;&apos;{searchQuery}&apos;&apos;
                  </button>
                </>
              ) : (
                <div className="p-6 text-center">
                  <Search className="mx-auto h-10 w-10 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-500">
                    No results found for &apos;&apos;{searchQuery}&apos;&apos;
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
