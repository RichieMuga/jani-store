"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { SlidersHorizontal, X, Heart, ChevronLeft, ChevronRight, ChevronDown, Home } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import SearchBarComponent from "@/app/common/search/searchBar"

const products = [
  {
    id: 1,
    name: "Nike Air Max 270",
    price: 2000,
    originalPrice: 2500,
    image: "/product-1.png",
    category: "Shoes",
    brand: "Nike",
    store: "Nike Official Store",
    sizes: ["40", "41", "42"],
    colors: [
      { name: "Black", hex: "#000000" },
      { name: "White", hex: "#FFFFFF" },
    ],
    inStock: true,
    isDigital: false,
    features: ["Air cushioning", "Breathable mesh"],
  },
  {
    id: 2,
    name: "Adidas Ultraboost",
    price: 2200,
    originalPrice: 2800,
    image: "/product-2.png",
    category: "Shoes",
    brand: "Adidas",
    store: "Adidas Store",
    sizes: ["39", "40", "41"],
    colors: [
      { name: "White", hex: "#FFFFFF" },
      { name: "Gray", hex: "#808080" },
    ],
    inStock: true,
    isDigital: false,
    features: ["Boost technology", "Primeknit upper"],
  },
  {
    id: 3,
    name: "Puma RS-X",
    price: 1800,
    originalPrice: 2300,
    image: "/puma-rsx-shoes.jpg",
    category: "Shoes",
    brand: "Puma",
    store: "Puma Official",
    sizes: ["41", "42", "43"],
    colors: [
      { name: "Blue", hex: "#0000FF" },
      { name: "Red", hex: "#FF0000" },
    ],
    inStock: true,
    isDigital: false,
    features: ["RS cushioning", "Retro design"],
  },
  {
    id: 4,
    name: "New Balance 574",
    price: 1900,
    originalPrice: 2400,
    image: "/new-balance-574-shoes.jpg",
    category: "Shoes",
    brand: "New Balance",
    store: "New Balance Store",
    sizes: ["40", "41", "42"],
    colors: [
      { name: "Gray", hex: "#808080" },
      { name: "Navy", hex: "#000080" },
    ],
    inStock: false,
    isDigital: false,
    features: ["ENCAP midsole", "Suede/mesh upper"],
  },
  {
    id: 5,
    name: "Reebok Classic",
    price: 1600,
    originalPrice: 2100,
    image: "/reebok-classic-shoes.jpg",
    category: "Shoes",
    brand: "Reebok",
    store: "Reebok Official",
    sizes: ["39", "40", "41"],
    colors: [
      { name: "White", hex: "#FFFFFF" },
      { name: "Black", hex: "#000000" },
    ],
    inStock: true,
    isDigital: false,
    features: ["Classic leather", "EVA midsole"],
  },
  {
    id: 6,
    name: "Converse Chuck Taylor",
    price: 1400,
    originalPrice: 1800,
    image: "/converse-chuck-taylor-shoes.jpg",
    category: "Shoes",
    brand: "Converse",
    store: "Converse Store",
    sizes: ["40", "41", "42"],
    colors: [
      { name: "Black", hex: "#000000" },
      { name: "Red", hex: "#FF0000" },
    ],
    inStock: true,
    isDigital: false,
    features: ["Canvas upper", "Rubber sole"],
  },
]

type FilterState = {
  priceRange: [number, number]
  brands: string[]
  sizes: string[]
  colors: string[]
  stores: string[]
  inStock: boolean
  features: string[]
}

export default function CategoryPage() {
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = 8
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 5000],
    brands: [],
    sizes: [],
    colors: [],
    stores: [],
    inStock: false,
    features: [],
  })

  const brands = ["Nike", "Adidas", "Puma", "New Balance", "Reebok", "Converse"]
  const sizes = ["39", "40", "41", "42", "43", "44"]
  const colorOptions = [
    { name: "Black", hex: "#000000" },
    { name: "White", hex: "#FFFFFF" },
    { name: "Blue", hex: "#0000FF" },
    { name: "Red", hex: "#FF0000" },
    { name: "Gray", hex: "#808080" },
    { name: "Green", hex: "#00FF00" },
    { name: "Navy", hex: "#000080" },
  ]
  const stores = [
    "Nike Official Store",
    "Adidas Store",
    "Puma Official",
    "New Balance Store",
    "Reebok Official",
    "Converse Store",
  ]
  const features = [
    "Air cushioning",
    "Boost technology",
    "Breathable mesh",
    "Primeknit upper",
    "RS cushioning",
    "ENCAP midsole",
  ]

  const handleFilterChange = (type: keyof FilterState, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [type]: value,
    }))
  }

  const toggleArrayFilter = (type: "brands" | "sizes" | "colors" | "stores" | "features", value: string) => {
    setFilters((prev) => ({
      ...prev,
      [type]: prev[type].includes(value) ? prev[type].filter((item) => item !== value) : [...prev[type], value],
    }))
  }

  const clearFilters = () => {
    setFilters({
      priceRange: [0, 5000],
      brands: [],
      sizes: [],
      colors: [],
      stores: [],
      inStock: false,
      features: [],
    })
  }

  const activeFilterCount =
    filters.brands.length +
    filters.sizes.length +
    filters.colors.length +
    filters.stores.length +
    filters.features.length +
    (filters.inStock ? 1 : 0)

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
          onValueChange={(value) => handleFilterChange("priceRange", value as [number, number])}
          max={5000}
          step={100}
          className="w-full"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="in-stock"
            checked={filters.inStock}
            onCheckedChange={(checked) => handleFilterChange("inStock", checked)}
          />
          <Label htmlFor="in-stock" className="text-sm font-normal cursor-pointer">
            In Stock Only
          </Label>
        </div>
      </div>

      {/* Brand Filter */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Brand</h3>
        <div className="space-y-2">
          {brands.map((brand) => (
            <div key={brand} className="flex items-center space-x-2">
              <Checkbox
                id={`brand-${brand}`}
                checked={filters.brands.includes(brand)}
                onCheckedChange={() => toggleArrayFilter("brands", brand)}
              />
              <Label htmlFor={`brand-${brand}`} className="text-sm font-normal cursor-pointer">
                {brand}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Store</h3>
        <div className="space-y-2">
          {stores.map((store) => (
            <div key={store} className="flex items-center space-x-2">
              <Checkbox
                id={`store-${store}`}
                checked={filters.stores.includes(store)}
                onCheckedChange={() => toggleArrayFilter("stores", store)}
              />
              <Label htmlFor={`store-${store}`} className="text-sm font-normal cursor-pointer">
                {store}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Size Filter */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Size</h3>
        <div className="grid grid-cols-3 gap-2">
          {sizes.map((size) => (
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

      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Color</h3>
        <div className="space-y-2">
          {colorOptions.map((color) => (
            <div key={color.name} className="flex items-center space-x-2">
              <Checkbox
                id={`color-${color.name}`}
                checked={filters.colors.includes(color.name)}
                onCheckedChange={() => toggleArrayFilter("colors", color.name)}
              />
              <Label
                htmlFor={`color-${color.name}`}
                className="text-sm font-normal cursor-pointer flex items-center gap-2"
              >
                <span className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: color.hex }} />
                {color.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Features</h3>
        <div className="space-y-2">
          {features.map((feature) => (
            <div key={feature} className="flex items-center space-x-2">
              <Checkbox
                id={`feature-${feature}`}
                checked={filters.features.includes(feature)}
                onCheckedChange={() => toggleArrayFilter("features", feature)}
              />
              <Label htmlFor={`feature-${feature}`} className="text-sm font-normal cursor-pointer">
                {feature}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Clear Filters */}
      {activeFilterCount > 0 && (
        <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
          Clear All Filters
        </Button>
      )}
    </div>
  )

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i)
        }
        pages.push("...")
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 2) {
        pages.push(1)
        pages.push("...")
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        pages.push(1)
        pages.push("...")
        pages.push(currentPage - 1)
        pages.push(currentPage)
        pages.push(currentPage + 1)
        pages.push("...")
        pages.push(totalPages)
      }
    }

    return pages
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 py-6 lg:px-6 xl:px-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Home className="h-4 w-4" />
          <span>/</span>
          <span>Categories</span>
          <span>/</span>
          <span className="text-foreground font-medium">Sports Shoes</span>
        </div>

        <div className="mb-6 bg-primary text-primary-foreground rounded-lg p-6">
          <h1 className="text-3xl font-bold text-balance mb-2">Sports Shoes</h1>
          <p className="text-primary-foreground/90">Discover our collection of premium athletic footwear</p>
        </div>

        <div className="mb-6 md:hidden">
          <div className="flex gap-2">
            <input
              type="search"
              placeholder="Search shoes..."
              className="flex-1 px-4 py-2 text-sm border border-r-0 rounded-l-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button className="px-4 py-2 bg-accent hover:bg-accent/90 text-accent-foreground rounded-r-md text-sm font-medium">
              Search
            </button>
          </div>
        </div>

        {/* Mobile Filter Button & Active Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{products.length} products</p>

            {/* Mobile Filter Button */}
            <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <SheetTrigger asChild>
                <Button size="sm" className="lg:hidden bg-accent hover:bg-accent/90 text-accent-foreground">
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
                  <X className="h-3 w-3 cursor-pointer" onClick={() => handleFilterChange("inStock", false)} />
                </Badge>
              )}
              {filters.brands.map((brand) => (
                <Badge key={brand} className="gap-1 bg-primary hover:bg-primary/90">
                  {brand}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => toggleArrayFilter("brands", brand)} />
                </Badge>
              ))}
              {filters.stores.map((store) => (
                <Badge key={store} className="gap-1 bg-primary hover:bg-primary/90">
                  {store}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => toggleArrayFilter("stores", store)} />
                </Badge>
              ))}
              {filters.sizes.map((size) => (
                <Badge key={size} className="gap-1 bg-primary hover:bg-primary/90">
                  Size {size}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => toggleArrayFilter("sizes", size)} />
                </Badge>
              ))}
              {filters.colors.map((color) => (
                <Badge key={color} className="gap-1 bg-primary hover:bg-primary/90">
                  {color}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => toggleArrayFilter("colors", color)} />
                </Badge>
              ))}
              {filters.features.map((feature) => (
                <Badge key={feature} className="gap-1 bg-primary hover:bg-primary/90">
                  {feature}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => toggleArrayFilter("features", feature)} />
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
                {activeFilterCount > 0 && <Badge className="bg-primary">{activeFilterCount}</Badge>}
              </div>
              <FilterContent />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 3xl:grid-cols-7 4xl:grid-cols-8">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="group relative overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-lg"
                >
                  {!product.inStock && (
                    <div className="absolute left-2 top-2 z-10 bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded">
                      Out of Stock
                    </div>
                  )}

                  {/* Product Image */}
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>

                  {/* Wishlist Button */}
                  <button className="absolute right-2 top-2 rounded-full bg-background/80 p-2 backdrop-blur transition-colors hover:bg-background">
                    <Heart className="h-4 w-4" />
                  </button>

                  {/* Product Info */}
                  <div className="p-3 space-y-2">
                    <h3 className="font-medium text-sm line-clamp-1">{product.name}</h3>
                    <p className="text-xs text-muted-foreground">{product.brand}</p>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground line-through">Ksh {product.originalPrice}</span>
                      <span className="text-lg font-bold">Ksh {product.price}</span>
                    </div>
                    <div className="flex gap-1">
                      {product.colors.slice(0, 3).map((color) => (
                        <div
                          key={color.name}
                          className="w-5 h-5 rounded-full border border-border"
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        />
                      ))}
                      {product.colors.length > 3 && (
                        <div className="w-5 h-5 rounded-full border border-border bg-muted flex items-center justify-center text-[10px]">
                          +{product.colors.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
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
                    <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="icon"
                      onClick={() => goToPage(page as number)}
                      className={currentPage === page ? "h-9 w-9 bg-primary hover:bg-primary/90" : "h-9 w-9"}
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
          </div>
        </div>
      </div>
    </div>
  )
}
