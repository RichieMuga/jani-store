"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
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
import {
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Home,
} from "lucide-react";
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

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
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

export default function CategoryPage() {
  const params = useParams();
  const rawCategory = params.category as string;
  const categoryName = decodeURIComponent(rawCategory);

  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 24;

  // Dynamic filter options from API data
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [availableSizes, setAvailableSizes] = useState<string[]>([]);
  const [availableColors, setAvailableColors] = useState<
    Array<{ name: string; hex: string }>
  >([]);
  const [availableStores, setAvailableStores] = useState<string[]>([]);
  const [availableFeatures, setAvailableFeatures] = useState<string[]>([]);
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

  // Fetch category info and products
  useEffect(() => {
    if (categoryName) {
      fetchCategoryAndProducts();
    }
  }, [categoryName]);

  // Apply filters when they change
  useEffect(() => {
    applyFilters();
  }, [products, filters]);

  // Update pagination when filtered products change
  useEffect(() => {
    setTotalPages(Math.ceil(filteredProducts.length / itemsPerPage));
    setCurrentPage(1);
  }, [filteredProducts]);

  // Fetch Categories and products using the new endpoint
  const fetchCategoryAndProducts = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "";
      const encodedCategoryName = encodeURIComponent(categoryName);

      const apiUrl = `${baseUrl}/api/categories/${encodedCategoryName}/products?limit=1000`;

      const response = await fetch(apiUrl);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch: ${response.status} - ${errorText}`);
      }

      const data = await response.json();

      if (data.category && Array.isArray(data.data)) {
        setCategory(data.category);
        setProducts(data.data);
        extractFilterOptions(data.data);
      } else {
        setError("Invalid response from server");
        setCategory(null);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unknown error");
      setCategory(null);
    } finally {
      setIsLoading(false);
    }
  };

  const extractFilterOptions = (products: Product[]) => {
    // Extract unique brands
    const brands = Array.from(
      new Set(products.filter((p) => p.brand).map((p) => p.brand!.name)),
    );
    setAvailableBrands(brands);

    // Extract unique stores - handle undefined store
    const stores = Array.from(
      new Set(products.filter((p) => p.store).map((p) => p.store!.storeName)),
    );
    setAvailableStores(stores);

    // Extract unique sizes - handle undefined mappings
    const sizes = Array.from(
      new Set(
        products.flatMap(
          (p) => p.productSizeMapping?.map((s) => s.size?.sizeName) || [],
        ),
      ),
    ).filter(Boolean) as string[];
    setAvailableSizes(sizes.sort());

    // Extract unique colors - handle undefined mappings
    const colorMap = new Map<string, string>();
    products.forEach((p) => {
      p.productColorMapping?.forEach((c) => {
        if (c.color && !colorMap.has(c.color.colorName)) {
          colorMap.set(c.color.colorName, c.color.colorHex);
        }
      });
    });
    const colors = Array.from(colorMap.entries()).map(([name, hex]) => ({
      name,
      hex,
    }));
    setAvailableColors(colors);

    // Extract unique features - handle undefined mappings
    const features = Array.from(
      new Set(
        products.flatMap(
          (p) => p.productFeatureMapping?.map((f) => f.featureName) || [],
        ),
      ),
    ).filter(Boolean) as string[];
    setAvailableFeatures(features);

    // Calculate max price
    const prices = products
      .map((p) => parseFloat(p.price))
      .filter((p) => !isNaN(p));
    if (prices.length > 0) {
      const max = Math.ceil(Math.max(...prices) / 100) * 100;
      setMaxPrice(max);
      setFilters((prev) => ({
        ...prev,
        priceRange: [0, max],
      }));
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Price filter
    filtered = filtered.filter((p) => {
      const price = parseFloat(p.price);
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    // In stock filter
    if (filters.inStock) {
      filtered = filtered.filter((p) => p.stockQuantity > 0);
    }

    // Brand filter
    if (filters.brands.length > 0) {
      filtered = filtered.filter(
        (p) => p.brand && filters.brands.includes(p.brand.name),
      );
    }

    // Store filter
    if (filters.stores.length > 0) {
      filtered = filtered.filter((p) =>
        filters.stores.includes(p.store?.storeName),
      );
    }

    // Size filter
    if (filters.sizes.length > 0) {
      filtered = filtered.filter((p) =>
        p.productSizeMapping?.some((s) =>
          filters.sizes.includes(s.size?.sizeName),
        ),
      );
    }

    // Color filter
    if (filters.colors.length > 0) {
      filtered = filtered.filter((p) =>
        p.productColorMapping?.some((c) =>
          filters.colors.includes(c.color?.colorName),
        ),
      );
    }

    // Feature filter
    if (filters.features.length > 0) {
      filtered = filtered.filter((p) =>
        p.productFeatureMapping?.some((f) =>
          filters.features.includes(f.featureName),
        ),
      );
    }

    setFilteredProducts(filtered);
  };

  const handleFilterChange = (type: keyof FilterState, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [type]: value,
    }));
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
      {/* Price Range */}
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

      {/* In Stock Filter */}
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

      {/* Brand Filter */}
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

      {/* Store Filter */}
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

      {/* Size Filter */}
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

      {/* Color Filter */}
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

      {/* Features Filter */}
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

      {/* Clear Filters */}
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

  // Get products for current page
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Helper function to get product image
  const getProductImage = (product: Product): string => {
    const coverImage = product.images.find((img) => img.isCover);
    return (
      coverImage?.imageUrl || product.images[0]?.imageUrl || "/placeholder.svg"
    );
  };

  // Helper function to get original price (for discount calculation)
  // Since your API doesn't have original price, we'll use the same price or add a markup
  const getOriginalPrice = (price: string): number => {
    const actualPrice = parseFloat(price);
    // Add 20% markup for demo purposes, or return same price if no discount
    return Math.round(actualPrice * 1.2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryGreen"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2 text-red-600">
            Error Loading Category
          </h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <p className="text-sm text-muted-foreground mb-4">
            Attempted to load:{" "}
            <code className="bg-muted px-2 py-1 rounded">{categoryName}</code>
          </p>
          <Link href="/products">
            <Button>Browse All Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Category Not Found</h1>
          <p className="text-muted-foreground mb-4">
            The category &quot;{categoryName}&quot; does not exist.
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            URL Parameter:{" "}
            <code className="bg-muted px-2 py-1 rounded">{rawCategory}</code>
          </p>
          <Link href="/products">
            <Button>Browse All Products</Button>
          </Link>
        </div>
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
          <Link href="/products" className="hover:text-foreground">
            Products
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium capitalize">
            {category.name}
          </span>
        </div>

        {/* Category Header */}
        <div className="mb-6 bg-primaryGreen text-white rounded-lg p-6">
          <h1 className="text-3xl font-bold text-balance mb-2">
            {category.name}
          </h1>
          <p className="text-white">
            {category.description ||
              `Explore our collection of ${category.name.toLowerCase()}`}
          </p>
        </div>

        {/* Mobile Filter Button & Active Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {filteredProducts.length} product
              {filteredProducts.length !== 1 ? "s" : ""}
            </p>

            {/* Mobile Filter Button */}
            <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <SheetTrigger asChild>
                <Button
                  size="sm"
                  className="lg:hidden bg-secondaryOrange hover:bg-secondaryOrange/90"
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
              <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                <SheetHeader className="mb-6">
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <FilterContent />
              </SheetContent>
            </Sheet>
          </div>

          {/* Active Filter Tags */}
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

        {/* Main Content */}
        <div className="flex gap-6">
          {/* Desktop Sidebar Filter */}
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

          {/* Product Grid */}
          <div className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  No products found matching your filters.
                </p>
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                  {paginatedProducts.map((product) => {
                    const actualPrice = parseFloat(product.price);
                    const originalPrice = getOriginalPrice(product.price);

                    return (
                      <ProductCard
                        key={product.id}
                        id={product.id}
                        name={product.productName}
                        image={getProductImage(product)}
                        priceFrom={originalPrice}
                        priceActual={actualPrice}
                        category={category.name.toLowerCase()}
                        brand={
                          product.brand?.name ||
                          product.store?.storeName ||
                          undefined
                        }
                        inStock={product.stockQuantity > 0}
                      />
                    );
                  })}
                </div>

                {/* Pagination */}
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
                        <ChevronLeft className="h-4 w-4" />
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
                        <ChevronRight className="h-4 w-4" />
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
      </div>
    </div>
  );
}
