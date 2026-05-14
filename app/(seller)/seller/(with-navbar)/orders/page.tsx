"use client";

import { useEffect, useState } from "react";
import SearchFilterComponent from "@/app/common/search/reusableSearchFilter";
import AdminOrderDetailsCard from "@/app/common/cards/adminOrderDetailsCard";
import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import FilterOrderModal from "@/app/common/modals/filterOrderModal";
import { useAdminSearch } from "@/hooks/use-search-hook";
import { Loader2, ShoppingBag } from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface OrderItem {
  quantity: number;
  unitPrice: string;
  product: {
    productName: string;
    SKU: string | null;
    store: { storeName: string };
    images: { imageUrl: string; isCover?: boolean }[];
  };
}

interface Order {
  id: string;
  orderStatus: string;
  totalPrice: string;
  createdAt: string;
  user: { id: string; email: string; firstName: string };
  orderItems: OrderItem[];
  shippingAddress: {
    city?: string;
    region?: string;
    addressLine?: string;
  } | null;
  pickupStation: string | null;
  shipment: {
    deliveryMode?: string;
    trackingNumber?: string;
    ETA?: string;
  } | null;
  payments: { paymentStatus: string; paymentMethod: string }[];
  note?: string | null;
  discount?: boolean;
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
const LIMIT = 10;

function mapOrderResult(item: unknown): Order {
  return item as Order;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function OrderPage() {
  // ── Full order list (no search) ─────────────────────────────────────────────
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [activeStatus, setActiveStatus] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(LIMIT),
        });
        if (activeStatus) params.set("status", activeStatus);

        const res = await fetch(`/api/orders/seller?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch orders");
        const json = await res.json();
        setOrders(json.data ?? []);
        setPagination(json.pagination);
      } catch (err) {
        console.error(err);
        setError("Could not load orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [currentPage, activeStatus, fetchTrigger]);

  // ── Search ──────────────────────────────────────────────────────────────────
  const search = useAdminSearch<Order>({
    endpoint: "/api/orders/seller",
    mapResult: mapOrderResult,
    extraParams: activeStatus ? { status: activeStatus } : {},
    pageSize: LIMIT,
  });

  // ── Unified view state ──────────────────────────────────────────────────────
  const { isSearchMode } = search;

  const isLoading = isSearchMode ? search.isSearching : loading;
  const activeError = isSearchMode ? search.error : error;
  const activeOrders = isSearchMode ? search.results : orders;
  const activeTotalPages = isSearchMode ? search.totalPages : pagination.totalPages;
  const activePage = isSearchMode ? search.page : currentPage;
  const handlePageChange = isSearchMode ? search.setPage : setCurrentPage;
  const displayTotal = isSearchMode ? search.total : pagination.total;

  const handleRetry = () => {
    if (isSearchMode) search.retry();
    else setFetchTrigger((n) => n + 1);
  };

  // Kept for the commented-out tab — wires status filter into both fetch paths
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleStatusChange = (status?: string) => {
    setActiveStatus(status);
    setCurrentPage(1);
    // search automatically picks up the new extraParams on next query change
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <section className="px-4 py-8 md:px-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Orders
        </h1>
        {!isLoading && !activeError && (
          <p className="text-sm text-gray-400 mt-1">
            {isSearchMode
              ? `${displayTotal} result${displayTotal !== 1 ? "s" : ""} for "${search.query}"`
              : `${displayTotal} order${displayTotal !== 1 ? "s" : ""} found`}
          </p>
        )}
      </div>

      {/* Search + Filter */}
      <div className="mb-4">
        <SearchFilterComponent
          placeholder="Search by order number..."
          filterModal={<FilterOrderModal />}
          value={search.query}
          onChange={search.setQuery}
          onSubmit={search.setQuery}
          showFilter={true}
        />
      </div>

      {/* Tabs — uncomment and wire handleStatusChange when ready */}
      {/* <div className="mb-6">
        <OrderTab onStatusChange={handleStatusChange} />
      </div> */}

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-28 gap-3 text-gray-400">
          <Loader2 className="h-8 w-8 animate-spin text-primaryGreen" />
          <p className="text-sm">
            {isSearchMode ? "Searching orders…" : "Loading orders…"}
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && activeError && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <ShoppingBag className="h-5 w-5 text-red-400" />
          </div>
          <p className="text-red-500 font-medium text-sm">{activeError}</p>
          <button
            onClick={handleRetry}
            className="mt-4 px-5 py-2 bg-primaryGreen text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !activeError && activeOrders.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <ShoppingBag className="h-7 w-7 text-gray-300" />
          </div>
          {isSearchMode ? (
            <>
              <p className="text-base font-semibold text-gray-600">No results found</p>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                No orders matched &ldquo;{search.query}&rdquo;. Try a different search.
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
              <p className="text-base font-semibold text-gray-600">No orders yet</p>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                Orders containing your products will appear here once customers place them.
              </p>
            </>
          )}
        </div>
      )}

      {/* Orders Grid */}
      {!isLoading && !activeError && activeOrders.length > 0 && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeOrders.map((order) => {
              const totalItems = order.orderItems.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );
              return (
                <AdminOrderDetailsCard
                  key={order.id}
                  tag={order.orderStatus.toLowerCase()}
                  delivery_mode={order.shipment?.deliveryMode ?? "—"}
                  orderId={order.id}
                  ETA={order.shipment?.ETA ?? "—"}
                  price={order.totalPrice}
                  discount={order.discount ?? false}
                  accountEmail={order.user.email}
                  accountName={order.user.firstName}
                  note={order.note ?? null}
                  noOfItems={totalItems}
                />
              );
            })}
          </div>

          <div className="mt-10">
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
