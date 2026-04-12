"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { SlidersHorizontal, X, Search, Home } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/app/common/cards/productCard";

type Product = {
  id: string;
  productName: string;
  price: string;
  description: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isDigital: boolean;
  categoryId: string;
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
  store: {
    id: string;
    storeName: string;
    location: string;
  };
  images: Array<{
    id: string;
    imageUrl: string;
    caption: string;
    isCover: boolean;
  }>;
  productColorMapping: Array<{
    id: string;
    color: {
      id: string;
      colorName: string;
      colorHex: string;
    };
    unitsAvailable: number;
  }>;
  productSizeMapping: Array<{
    id: string;
    size: {
      id: string;
      sizeName: string;
      productType: string;
    };
    unitsAvailable: number;
  }>;
  productFeatureMapping: Array<{
    id: string;
    featureName: string;
    featureValue: string;
  }>;
};

type FilterState = {
  priceRange: [number, number];
  brands: string[];
  sizes: string[];
  colors: string[];
  stores: string[];
  inStock: boolean;
  features: string[];
};

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const itemsPerPage = 24;

  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [availableSizes, setAvailableSizes] = useState<string[]>([]);
  const [availableColors, setAvailableColors] = useState<
    Array<{ name: string; hex: string }>
  >([]);
  const [availableStores, setAvailableStores] = useState<string[]>([]);
  const [availableFeatures, setAvailableFeatures] = useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = useState<
    Array<{ id: string; name: string; slug: string }>
  >([]);
  const [maxPrice, setMaxPrice] = useState(5000);

  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 5000],
    brands: [],
    sizes: [],
    colors: [],
    stores: [],
    inStock: false,
    features: [],
  });

  useEffect(() => {
    if (initialQuery) {
      fetchSearchResults();
    }
  }, [initialQuery]);

  useEffect(() => {
    applyFilters();
  }, [filters, currentPage]);

  const fetchSearchResults = async () => {
    if (!initialQuery.trim()) return;

    setIsLoading(true);
    setApiError(null);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "";

      const params = new URLSearchParams();
      params.set("productName", initialQuery);
      params.set("limit", "50");

      if (initialCategory) {
        params.set("categoryId", initialCategory);
      }

      const url = `${baseUrl}/api/products?${params.toString()}`;
     console.log("Search page fetching:", url);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Search page data:", data);

      if (data.success && data.data) {
        const fetchedProducts: Product[] = data.data;

        // CRITICAL FIX: Filter client-side to ensure products actually match the search
        // This handles cases where the API returns all products instead of empty array
        const searchTerm = initialQuery.toLowerCase().trim();

        const matchingProducts = fetchedProducts.filter((product: Product) => {
          const productName = product.productName.toLowerCase();
          const description = (product.description || "").toLowerCase();

          // Check if search term is in product name OR description
          // OR if product name contains the search term (for partial matches)
          return (
            productName.includes(searchTerm) ||
            description.includes(searchTerm) ||
            // Also check for partial word matches (e.g., "shirt" in "t-shirt")
            searchTerm
              .split(" ")
              .some(
                (term) =>
                  productName.includes(term) || description.includes(term),
              )
          );
        });

        console.log(
          `API returned ${fetchedProducts.length} products, ${matchingProducts.length} actually match "${initialQuery}"`,
        );

        // If API returned products but none match, it's returning all products incorrectly
        const finalProducts =
          matchingProducts.length > 0 ? matchingProducts : [];

        setProducts(finalProducts);
        setFilteredProducts(finalProducts);
        setTotalResults(finalProducts.length);
        setTotalPages(Math.ceil(finalProducts.length / itemsPerPage));
        setCurrentPage(1);

        if (finalProducts.length > 0) {
          extractFilterOptions(finalProducts);
          const prices = finalProducts.map((p: Product) => parseFloat(p.price));
          if (prices.length > 0) {
            const max = Math.ceil(Math.max(...prices) / 100) * 100;
            setMaxPrice(max);
            setFilters((prev) => ({
              ...prev,
              priceRange: [0, max],
            }));
          }
        } else {
          // No matches - clear filters
          setAvailableBrands([]);
          setAvailableCategories([]);
          setAvailableColors([]);
          setAvailableFeatures([]);
          setAvailableSizes([]);
          setAvailableStores([]);
        }
      } else {
        setProducts([]);
        setFilteredProducts([]);
        setTotalResults(0);
        setTotalPages(0);
      }
    } catch (error) {
      console.error("Error fetching search results:", error);
      setApiError(
        error instanceof Error ? error.message : "Failed to fetch results",
      );
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const extractFilterOptions = (products: Product[]) => {
    const brands = Array.from(
      new Set(products.filter((p) => p.brand).map((p) => p.brand!.name)),
    );
    setAvailableBrands(brands);

    const stores = Array.from(new Set(products.map((p) => p.store.storeName)));
    setAvailableStores(stores);

    const categories = Array.from(
      new Map(products.map((p) => [p.category.id, p.category])).values(),
    );
    setAvailableCategories(categories);

    const sizes = Array.from(
      new Set(
        products.flatMap((p) =>
          p.productSizeMapping.map((s) => s.size.sizeName),
        ),
      ),
    );
    setAvailableSizes(sizes.sort());

    const colorMap = new Map<string, string>();
    products.forEach((p) => {
      p.productColorMapping.forEach((c) => {
        if (!colorMap.has(c.color.colorName)) {
          colorMap.set(c.color.colorName, c.color.colorHex);
        }
      });
    });
    const colors = Array.from(colorMap.entries()).map(([name, hex]) => ({
      name,
      hex,
    }));
    setAvailableColors(colors);

    const features = Array.from(
      new Set(
        products.flatMap((p) =>
          p.productFeatureMapping.map((f) => f.featureName),
        ),
      ),
    );
    setAvailableFeatures(features);
  };

  const applyFilters = () => {
    let filtered = [...products];

    filtered = filtered.filter((p) => {
      const price = parseFloat(p.price);
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    if (filters.inStock) {
      filtered = filtered.filter((p) => p.stockQuantity > 0);
    }

    if (filters.brands.length > 0) {
      filtered = filtered.filter(
        (p) => p.brand && filters.brands.includes(p.brand.name),
      );
    }

    if (filters.stores.length > 0) {
      filtered = filtered.filter((p) =>
        filters.stores.includes(p.store.storeName),
      );
    }

    if (filters.sizes.length > 0) {
      filtered = filtered.filter((p) =>
        p.productSizeMapping.some((s) =>
          filters.sizes.includes(s.size.sizeName),
        ),
      );
    }

    if (filters.colors.length > 0) {
      filtered = filtered.filter((p) =>
        p.productColorMapping.some((c) =>
          filters.colors.includes(c.color.colorName),
        ),
      );
    }

    if (filters.features.length > 0) {
      filtered = filtered.filter((p) =>
        p.productFeatureMapping.some((f) =>
          filters.features.includes(f.featureName),
        ),
      );
    }

    setFilteredProducts(filtered);
    setTotalPages(Math.ceil(filtered.length / itemsPerPage));
  };

  const handleFilterChange = (type: keyof FilterState, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [type]: value,
    }));
    setCurrentPage(1);
  };

  const toggleArrayFilter = (
    type: "brands" | "sizes" | "colors" | "stores" | "features",
    value: string,
  ) => {
    setFilters((prev) => ({
      ...prev,
      [type]: prev[type].includes(value)
        ? prev[type].filter((item) => item !== value)
        : [...prev[type], value],
    }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      priceRange: [0, maxPrice],
      brands: [],
      sizes: [],
      colors: [],
      stores: [],
      inStock: false,
      features: [],
    });
    setCurrentPage(1);
  };

  const activeFilterCount =
    filters.brands.length +
    filters.sizes.length +
    filters.colors.length +
    filters.stores.length +
    filters.features.length +
    (filters.inStock ? 1 : 0);

  const FilterContent = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Price Range</h3>
          <span className="text-sm text-muted-foreground">
            Ksh {filters.priceRange[0]} - Ksh {filters.priceRange[1]}
          </span>
        </div>
        <Slider
          value={filters.priceRange}
          onValueChange={(value) =>
            handleFilterChange("priceRange", value as [number, number])
          }
          max={maxPrice}
          step={100}
          className="w-full"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="in-stock"
            checked={filters.inStock}
            onCheckedChange={(checked) =>
              handleFilterChange("inStock", checked)
            }
          />
          <Label
            htmlFor="in-stock"
            className="text-sm font-normal cursor-pointer"
          >
            In Stock Only
          </Label>
        </div>
      </div>

      {availableCategories.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Categories</h3>
          <div className="space-y-2">
            {availableCategories.map((cat) => (
              <div key={cat.id} className="flex items-center space-x-2">
                <Link
                  href={`/products/category/${cat.slug}`}
                  className="text-sm text-primaryGreen hover:underline"
                >
                  {cat.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {availableBrands.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Brand</h3>
          <div className="space-y-2">
            {availableBrands.map((brand) => (
              <div key={brand} className="flex items-center space-x-2">
                <Checkbox
                  id={`brand-${brand}`}
                  checked={filters.brands.includes(brand)}
                  onCheckedChange={() => toggleArrayFilter("brands", brand)}
                />
                <Label
                  htmlFor={`brand-${brand}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {brand}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {availableStores.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Store</h3>
          <div className="space-y-2">
            {availableStores.map((store) => (
              <div key={store} className="flex items-center space-x-2">
                <Checkbox
                  id={`store-${store}`}
                  checked={filters.stores.includes(store)}
                  onCheckedChange={() => toggleArrayFilter("stores", store)}
                />
                <Label
                  htmlFor={`store-${store}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {store}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {availableSizes.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Size</h3>
          <div className="grid grid-cols-3 gap-2">
            {availableSizes.map((size) => (
              <Button
                key={size}
                variant={filters.sizes.includes(size) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleArrayFilter("sizes", size)}
                className="h-10"
              >
                {size}
              </Button>
            ))}
          </div>
        </div>
      )}

      {availableColors.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Color</h3>
          <div className="space-y-2">
            {availableColors.map((color) => (
              <div key={color.name} className="flex items-center space-x-2">
                <Checkbox
                  id={`color-${color.name}`}
                  checked={filters.colors.includes(color.name)}
                  onCheckedChange={() =>
                    toggleArrayFilter("colors", color.name)
                  }
                />
                <Label
                  htmlFor={`color-${color.name}`}
                  className="text-sm font-normal cursor-pointer flex items-center gap-2"
                >
                  <span
                    className="w-4 h-4 rounded-full border border-border"
                    style={{ backgroundColor: `#${color.hex}` }}
                  />
                  {color.name}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {availableFeatures.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Features</h3>
          <div className="space-y-2">
            {availableFeatures.map((feature) => (
              <div key={feature} className="flex items-center space-x-2">
                <Checkbox
                  id={`feature-${feature}`}
                  checked={filters.features.includes(feature)}
                  onCheckedChange={() => toggleArrayFilter("features", feature)}
                />
                <Label
                  htmlFor={`feature-${feature}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {feature}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeFilterCount > 0 && (
        <Button
          variant="outline"
          onClick={clearFilters}
          className="w-full bg-transparent"
        >
          Clear All Filters
        </Button>
      )}
    </div>
  );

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
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 3) {
      for (let i = 1; i <= 4; i++) pages.push(i);
      pages.push("...");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1);
      pages.push("...");
      for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push("...");
      pages.push(currentPage - 1);
      pages.push(currentPage);
      pages.push(currentPage + 1);
      pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  };

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Helper to get product image
  const getProductImage = (product: Product) => {
    const coverImage = product.images.find((img) => img.isCover);
    if (coverImage) {
      return coverImage.imageUrl;
    }
    return product.images[0]?.imageUrl || "/placeholder.svg";
  };

  // Helper to calculate discount (you may need to adjust based on your data)
  const getProductPrice = (product: Product) => {
    const price = parseFloat(product.price);
    // If you have original price data, use it. Otherwise, use same price for both
    return {
      actual: price,
      from: price, // You might want to add original price field to your API
    };
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 py-6 lg:px-6 xl:px-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Home className="h-4 w-4" />
          <span>/</span>
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">Search</span>
        </div>

        <div className="mb-6 bg-primaryGreen text-white rounded-lg p-6">
          <h1 className="text-3xl font-bold text-balance mb-2">
            Search Results
          </h1>
          <p className="text-white/90">
            {initialQuery
              ? `Found ${filteredProducts.length} result${filteredProducts.length !== 1 ? "s" : ""} for "${initialQuery}"`
              : "Enter a search term to find products"}
          </p>
        </div>

        {isLoading && (
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryGreen" />
          </div>
        )}

        {!isLoading && apiError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
            Error: {apiError}
          </div>
        )}

        {!isLoading && !initialQuery && (
          <div className="text-center py-12">
            <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Enter a search term in the navigation bar to find products
            </p>
          </div>
        )}

        {!isLoading && initialQuery && !apiError && (
          <>
            <div className="mb-6 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {activeFilterCount > 0
                    ? `Showing ${filteredProducts.length} of ${products.length} results`
                    : `Showing ${filteredProducts.length} results`}
                </p>

                <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                  <SheetTrigger asChild>
                    <Button
                      size="sm"
                      className="lg:hidden bg-secondaryOrange hover:bg-secondaryOrange/90"
                      disabled={products.length === 0}
                    >
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filters
                      {activeFilterCount > 0 && (
                        <Badge
                          variant="secondary"
                          className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center"
                        >
                          {activeFilterCount}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="bottom"
                    className="h-[85vh] overflow-y-auto"
                  >
                    <SheetHeader className="mb-6">
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <FilterContent />
                  </SheetContent>
                </Sheet>
              </div>

              {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2">
                  {filters.inStock && (
                    <Badge className="gap-1 bg-primary hover:bg-primary/90">
                      In Stock
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChange("inStock", false)}
                      />
                    </Badge>
                  )}
                  {filters.brands.map((brand) => (
                    <Badge
                      key={brand}
                      className="gap-1 bg-primary hover:bg-primary/90"
                    >
                      {brand}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => toggleArrayFilter("brands", brand)}
                      />
                    </Badge>
                  ))}
                  {filters.stores.map((store) => (
                    <Badge
                      key={store}
                      className="gap-1 bg-primary hover:bg-primary/90"
                    >
                      {store}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => toggleArrayFilter("stores", store)}
                      />
                    </Badge>
                  ))}
                  {filters.sizes.map((size) => (
                    <Badge
                      key={size}
                      className="gap-1 bg-primary hover:bg-primary/90"
                    >
                      Size {size}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => toggleArrayFilter("sizes", size)}
                      />
                    </Badge>
                  ))}
                  {filters.colors.map((color) => (
                    <Badge
                      key={color}
                      className="gap-1 bg-primary hover:bg-primary/90"
                    >
                      {color}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => toggleArrayFilter("colors", color)}
                      />
                    </Badge>
                  ))}
                  {filters.features.map((feature) => (
                    <Badge
                      key={feature}
                      className="gap-1 bg-primary hover:bg-primary/90"
                    >
                      {feature}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => toggleArrayFilter("features", feature)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-6">
              <aside className="hidden lg:block w-64 shrink-0">
                <div className="sticky top-24 space-y-6 rounded-lg border bg-card p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Filters</h2>
                    {activeFilterCount > 0 && (
                      <Badge className="bg-primary">{activeFilterCount}</Badge>
                    )}
                  </div>
                  <FilterContent />
                </div>
              </aside>

              <div className="flex-1">
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-12">
                    <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-lg mb-2">
                      No products found for &ldquo;{initialQuery}&ldquo;
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Try checking your spelling or use more general terms
                    </p>
                    <Link href="/products">
                      <Button>Browse All Products</Button>
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                      {paginatedProducts.map((product) => {
                        const { actual, from } = getProductPrice(product);

                        return (
                          <ProductCard
                            key={product.id}
                            id={product.id}
                            name={product.productName}
                            image={getProductImage(product)}
                            priceActual={actual}
                            priceFrom={from}
                            category={product.category.slug}
                            brand={
                              product.brand?.name || product.store.storeName
                            }
                            inStock={product.stockQuantity > 0}
                          />
                        );
                      })}
                    </div>

                    {totalPages > 1 && (
                      <div className="mt-8 flex flex-col items-center gap-4">
                        <div className="flex items-center gap-1 flex-wrap justify-center">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="h-9 w-9"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="m15 18-6-6 6-6" />
                            </svg>
                          </Button>

                          {getPageNumbers().map((page, index) =>
                            page === "..." ? (
                              <span
                                key={`ellipsis-${index}`}
                                className="px-2 text-muted-foreground"
                              >
                                ...
                              </span>
                            ) : (
                              <Button
                                key={page}
                                variant={
                                  currentPage === page ? "default" : "outline"
                                }
                                size="icon"
                                onClick={() => goToPage(page as number)}
                                className={
                                  currentPage === page
                                    ? "h-9 w-9 bg-primary hover:bg-primary/90"
                                    : "h-9 w-9"
                                }
                              >
                                {page}
                              </Button>
                            ),
                          )}

                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="h-9 w-9"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="m9 18 6-6-6-6" />
                            </svg>
                          </Button>
                        </div>

                        <p className="text-sm text-muted-foreground">
                          Page {currentPage} of {totalPages}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryGreen" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
