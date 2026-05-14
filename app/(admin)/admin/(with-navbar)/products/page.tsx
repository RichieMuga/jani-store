"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProductAdminCard } from "@/app/common/cards/adminProductCard";
import FilterProductModal from "@/app/common/modals/filterProductModal";
import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import { Loader2, Package, Plus } from "lucide-react";
import ReusableSearchFilterComponent from "@/app/common/search/reusableSearchFilter";
import { useAdminSearch } from "@/hooks/use-search-hook";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Product {
  id: string;
  productName: string;
  price: string;
  categoryId: string;
  description: string | null;
  isDigital: boolean;
  SKU: string | null;
  stockQuantity: number;
  lowStockThreshold: number;
  createdAt: string;
  store: { id: string; storeName: string; location: string };
  category: { id: string; name: string; slug: string };
  brand: { id: string; name: string; logo: string | null } | null;
  images: { id: string; imageUrl: string; caption: string; isCover: boolean }[];
  productColorMapping: {
    id: string;
    unitsAvailable: number;
    color: { id: string; colorName: string; colorHex: string };
  }[];
  productSizeMapping: {
    id: string;
    unitsAvailable: number;
    size: { id: string; sizeName: string; productType: string };
  }[];
  productFeatureMapping: {
    id: string;
    featureName: string;
    featureValue: string;
  }[];
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const LIMIT = 12;

/** Shape expected by ProductAdminCard */
interface CardProduct {
  id: string;
  name: string;
  category: string;
  size: string;
  color: string;
  capacity: string;
  price: number;
  unitsAvailable: number;
  digital: boolean;
  whatsInBox: string;
  sku: string;
  imageUrl: string;
}

function toCardProduct(product: Product): CardProduct {
  const coverImage =
    product.images.find((img) => img.isCover)?.imageUrl ||
    product.images[0]?.imageUrl ||
    "/placeholder.svg?height=200&width=200";

  return {
    id: product.id,
    name: product.productName,
    category: product.category.name,
    size: product.productSizeMapping.map((s) => s.size.sizeName).join(", ") || "—",
    color: product.productColorMapping.map((c) => c.color.colorName).join(", ") || "—",
    capacity:
      product.productFeatureMapping.find(
        (f) => f.featureName.toLowerCase() === "capacity",
      )?.featureValue || "—",
    price: parseFloat(product.price),
    unitsAvailable: product.stockQuantity,
    digital: product.isDigital,
    whatsInBox:
      product.productFeatureMapping.find(
        (f) =>
          f.featureName.toLowerCase() === "whats in box" ||
          f.featureName.toLowerCase() === "what's in box",
      )?.featureValue || "—",
    sku: product.SKU || "—",
    imageUrl: coverImage,
  };
}

/** Maps a raw API item to the Product shape used by this page */
function mapProductResult(item: unknown): Product {
  return item as Product;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function ProductsAdminPage() {
  const router = useRouter();

  // ── Store (loaded once on mount) ───────────────────────────────────────────
  const [storeId, setStoreId] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string>("");
  const [loadingStore, setLoadingStore] = useState(true);
  const [storeError, setStoreError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStore = async () => {
      setLoadingStore(true);
      setStoreError(null);
      try {
        const res = await fetch("/api/stores/seller");
        if (!res.ok) throw new Error("Failed to fetch store");
        const json = await res.json();
        const store = json.stores?.[0];
        if (!store) throw new Error("No store found");
        setStoreId(store.id);
        setStoreName(store.storeName);
      } catch {
        setStoreError("Could not load your store. Please try again.");
      } finally {
        setLoadingStore(false);
      }
    };
    fetchStore();
  }, []);

  // ── Full product list (no search) ───────────────────────────────────────────
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [productsFetchTrigger, setProductsFetchTrigger] = useState(0);

  useEffect(() => {
    if (!storeId) return;

    const fetchProducts = async () => {
      setLoadingProducts(true);
      setProductsError(null);
      try {
        const res = await fetch(
          `/api/products/seller?storeId=${storeId}&page=${currentPage}&limit=${LIMIT}`,
        );
        if (!res.ok) throw new Error("Failed to fetch products");
        const json = await res.json();
        setProducts(json.data ?? []);
        setPagination(json.pagination);
      } catch (err) {
        console.log(err);
        setProductsError("Could not load products. Please try again.");
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, [storeId, currentPage, productsFetchTrigger]);

  // ── Search ──────────────────────────────────────────────────────────────────
  // Disabled until storeId is available so we never fire a request without it.
  const search = useAdminSearch<Product>({
    endpoint: "/api/products/seller",
    mapResult: mapProductResult,
    extraParams: storeId ? { storeId, limit: String(LIMIT) } : {},
    enabled: !!storeId,
    pageSize: LIMIT,
  });

  // ── Unified view state ──────────────────────────────────────────────────────
  const { isSearchMode } = search;

  const isLoading = loadingStore || (isSearchMode ? search.isSearching : loadingProducts);
  const error = storeError || (isSearchMode ? search.error : productsError);

  const activeProducts = isSearchMode ? search.results : products;
  const activeTotalPages = isSearchMode ? search.totalPages : pagination.totalPages;
  const activePage = isSearchMode ? search.page : currentPage;
  const handlePageChange = isSearchMode ? search.setPage : setCurrentPage;

  const displayTotal = isSearchMode ? search.total : pagination.total;

  const handleRetry = () => {
    if (storeError) {
      window.location.reload();
    } else if (isSearchMode) {
      search.retry();
    } else {
      setProductsFetchTrigger((n) => n + 1);
    }
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <section className="px-4 py-6 md:px-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {storeName ? `${storeName} — Products` : "My Products"}
          </h1>
          {!isLoading && !error && (
            <p className="text-sm text-gray-500 mt-0.5">
              {isSearchMode
                ? `${displayTotal} result${displayTotal !== 1 ? "s" : ""} for "${search.query}"`
                : `${displayTotal} product${displayTotal !== 1 ? "s" : ""} listed`}
            </p>
          )}
        </div>

        <button
          onClick={() => router.push("/seller/products/create")}
          className="flex items-center gap-2 px-4 py-2 bg-primaryGreen text-white rounded-sm text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Search & Filter */}
      <div className="mb-6">
        <ReusableSearchFilterComponent
          placeholder="Enter product to search..."
          filterModal={<FilterProductModal />}
          value={search.query}
          onChange={search.setQuery}
          onSubmit={search.setQuery}
          showFilter={true}
        />
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-500">
          <Loader2 className="h-8 w-8 animate-spin text-primaryGreen" />
          <p className="text-sm">
            {isSearchMode ? "Searching products..." : "Loading products..."}
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-red-500 font-medium">{error}</p>
          <button
            onClick={handleRetry}
            className="mt-4 px-4 py-2 bg-primaryGreen text-white rounded-sm text-sm hover:bg-teal-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !error && activeProducts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
          <Package className="h-16 w-16 mb-4 opacity-30" />
          {isSearchMode ? (
            <>
              <p className="text-lg font-medium text-gray-600">No results found</p>
              <p className="text-sm mt-1 text-gray-400">
                No products matched &ldquo;{search.query}&rdquo;. Try a different search.
              </p>
              <button
                onClick={search.clear}
                className="mt-4 text-sm text-primaryGreen underline hover:opacity-80"
              >
                Clear search
              </button>
            </>
          ) : (
            <>
              <p className="text-lg font-medium text-gray-600">No products yet</p>
              <p className="text-sm mt-1 text-gray-400">
                Your store doesn&apos;t have any products listed. Add your first one to get started.
              </p>
              <button
                onClick={() => router.push("/seller/products/create")}
                className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-primaryGreen text-white rounded-sm text-sm font-medium hover:bg-teal-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create your first product
              </button>
            </>
          )}
        </div>
      )}

      {/* Product Grid */}
      {!isLoading && !error && activeProducts.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {activeProducts.map((product) => (
              <ProductAdminCard key={product.id} product={toCardProduct(product)} />
            ))}
          </div>

          <div className="mt-8">
            <PaginationAdmin
              currentPage={activePage}
              totalPages={activeTotalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </section>
  );
}
