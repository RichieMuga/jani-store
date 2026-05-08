"use client";

import { useEffect, useState } from "react";
import SearchFilterComponent from "@/app/common/search/searchFilter";
// import OrderTab from "@/app/common/tabs/orderTab";
import AdminOrderDetailsCard from "@/app/common/cards/adminOrderDetailsCard";
import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import FilterOrderModal from "@/app/common/modals/filterOrderModal";
import { Loader2, ShoppingBag } from "lucide-react";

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
  user: {
    id: string;
    email: string;
    firstName: string;
  };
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
  payments: {
    paymentStatus: string;
    paymentMethod: string;
  }[];
  note?: string | null;
  discount?: boolean;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const LIMIT = 10;

export default function OrderPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [activeStatus, setActiveStatus] = useState<string | undefined>(
    undefined,
  );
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

  const handleRetry = () => setFetchTrigger((n) => n + 1);

  const handleStatusChange = (status?: string) => {
    setActiveStatus(status);
    setCurrentPage(1);
  };

  return (
    <section className="px-4 py-8 md:px-8 max-w-screen-xl mx-auto">
      {/* Page Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Orders
        </h1>
        {!loading && !error && (
          <p className="text-sm text-gray-400 mt-1">
            {pagination.total} order{pagination.total !== 1 ? "s" : ""} found
          </p>
        )}
      </div>

      {/* Search + Filter */}
      <div className="mb-4">
        <SearchFilterComponent
          placeholder="Search by order number..."
          filterModal={<FilterOrderModal />}
        />
      </div>

      {/* Tabs */}
      {/* <div className="mb-6">
        <OrderTab onStatusChange={handleStatusChange} />
      </div>*/}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-28 gap-3 text-gray-400">
          <Loader2 className="h-8 w-8 animate-spin text-primaryGreen" />
          <p className="text-sm">Loading orders…</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <ShoppingBag className="h-5 w-5 text-red-400" />
          </div>
          <p className="text-red-500 font-medium text-sm">{error}</p>
          <button
            onClick={handleRetry}
            className="mt-4 px-5 py-2 bg-primaryGreen text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && orders.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <ShoppingBag className="h-7 w-7 text-gray-300" />
          </div>
          <p className="text-base font-semibold text-gray-600">No orders yet</p>
          <p className="text-sm text-gray-400 mt-1 max-w-xs">
            Orders containing your products will appear here once customers
            place them.
          </p>
        </div>
      )}

      {/* Orders Grid */}
      {!loading && !error && orders.length > 0 && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {orders.map((order) => {
              const totalItems = order.orderItems.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );
              const deliveryMode = order.shipment?.deliveryMode ?? "—";
              const ETA = order.shipment?.ETA ?? "—";

              return (
                <AdminOrderDetailsCard
                  key={order.id}
                  tag={order.orderStatus.toLowerCase()}
                  delivery_mode={deliveryMode}
                  orderId={order.id}
                  ETA={ETA}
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
              currentPage={currentPage}
              totalPages={pagination.totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}
    </section>
  );
}
