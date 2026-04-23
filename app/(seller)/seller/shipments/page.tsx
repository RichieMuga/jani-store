"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import StatsCards from "@/app/common/cards/adminShipmentStatsCard";
import ShipmentList from "@/app/common/cards/AdminShipmentCardDetails";
import EditShipmentModal from "@/app/common/modals/adminEditShipmentsModal";
import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import { FiSearch, FiRefreshCw, FiPlus } from "react-icons/fi";

// ─── Types (aligned to real API response) ────────────────────────────────────

export type ShipmentStatus =
  | "PENDING"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "RETURNED"
  | "CANCELLED";

export type ShipmentCarrier =
  | "DHL"
  | "FEDEX"
  | "UPS"
  | "ARAMEX"
  | "POSTA_KENYA"
  | "G4S"
  | "FARGO"
  | "SENDY"
  | "CUSTOM";

export interface ShipmentUser {
  id: string;
  email: string;
  name: string | null;
  phone_number: string | null;
}

export interface ShipmentProduct {
  id: string;
  productName: string;
  price: string;
  images: {
    id: string;
    productId: string;
    imageUrl: string;
    caption: string;
    orderIndex: number;
    isCover: boolean;
    createdAt: string;
    updatedAt: string;
  }[];
}

export interface ShipmentOrderItem {
  id: string;
  orderItemId: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  productsAtRoute: string | null;
  createdAt: string;
  updatedAt: string;
  product: ShipmentProduct;
}

export interface ShipmentOrder {
  id: string;
  userId: string;
  orderDate: string;
  shippingAddressId: string | null;
  pickupStationId: string | null; // ← key for detecting pickup orders
  subtotal: string;
  shippingCost: string;
  tax: string;
  discountAmount: string;
  totalPrice: string;
  orderStatus: string;
  promoId: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: ShipmentUser;
  shippingAddress: {
    city: string;
    region: string;
    houseNumber: string;
    phoneNumber: string;
    additionalInformation?: string | null;
  } | null;
  orderItems: ShipmentOrderItem[];
}

export interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  location: string | null; // ← used as location fallback
  description: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface Shipment {
  id: string;
  shipmentId: string;
  orderId: string;
  trackingNumber: string | null;
  carrier: ShipmentCarrier;
  carrierName: string | null;
  status: ShipmentStatus;
  estimatedDelivery: string | null;
  actualDelivery: string | null;
  shippedAt: string | null;
  pickupAddress: string | null; // ← location for pickup shipments
  pickupDate: string | null;
  deliveryAddress: string | null; // ← location for home delivery shipments
  deliveryNotes: string | null;
  signature: string | null;
  receivedBy: string | null;
  shippingCost: string; // decimal string e.g. "1" — parse before use
  insuranceCost: string;
  weight: string | null;
  dimensions: string | null;
  packageCount: number;
  notes: string | null;
  metadata: unknown | null;
  pickupStationId: string | null;
  isPickup: boolean;
  pickupCode: string | null;
  pickupBy: string | null;
  pickedUpAt: string | null;
  returnRequested: boolean;
  returnReason: string | null;
  returnRequestedAt: string | null;
  returnApproved: boolean;
  returnApprovedAt: string | null;
  returnTrackingNumber: string | null;
  rescheduleCount: number;
  lastRescheduledAt: string | null;
  rescheduleReason: string | null;
  createdAt: string;
  updatedAt: string;
  order: ShipmentOrder;
  trackingEvents: TrackingEvent[];
  _count: {
    trackingEvents: number;
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ShipmentsResponse {
  data: Shipment[];
  pagination: Pagination;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function computeStats(shipments: Shipment[], total: number) {
  return {
    total,
    inTransit: shipments.filter((s) => s.status === "IN_TRANSIT").length,
    deliveredToday: shipments.filter((s) => s.status === "DELIVERED").length,
    // TODO: replace with a dedicated aggregate stats endpoint —
    // summing the current page only gives a per-page partial value
    totalValue: 0,
  };
}

const STATUS_OPTIONS = [
  { label: "All Status", value: "all" },
  { label: "Pending", value: "PENDING" },
  { label: "Picked Up", value: "PICKED_UP" },
  { label: "In Transit", value: "IN_TRANSIT" },
  { label: "Out for Delivery", value: "OUT_FOR_DELIVERY" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Failed", value: "FAILED" },
  { label: "Returned", value: "RETURNED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const LIMIT = 10;

// ─── Component ────────────────────────────────────────────────────────────────

export default function ShipmentDashboard() {
  const router = useRouter();

  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(LIMIT),
      });
      if (filterStatus !== "all") params.set("status", filterStatus);
      if (searchTerm.trim()) params.set("trackingNumber", searchTerm.trim());

      const res = await fetch(`/api/shipments/seller?${params}`);
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      const json: ShipmentsResponse = await res.json();
      setShipments(json.data);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shipments");
    } finally {
      setLoading(false);
    }
  }, [currentPage, filterStatus, searchTerm]);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, searchTerm]);

  const commitSearch = () => setSearchTerm(searchInput);

  const stats = useMemo(
    () => computeStats(shipments, pagination.total),
    [shipments, pagination.total],
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        <StatsCards stats={stats} />

        <div className="mt-8 space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Search */}
            <div className="flex flex-1 min-w-0 gap-2">
              <input
                type="text"
                placeholder="Search tracking number…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && commitSearch()}
                className="flex-1 min-w-0 rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen"
              />
              <button
                onClick={commitSearch}
                className="rounded-md bg-primaryGreen px-4 py-2 text-white hover:bg-opacity-90 flex items-center gap-2 shrink-0 text-sm"
              >
                <FiSearch size={16} />
                Search
              </button>
            </div>

            {/* Status filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            {/* Refresh */}
            <button
              onClick={fetchShipments}
              disabled={loading}
              title="Refresh"
              className="rounded-md border border-border px-3 py-2 text-muted-foreground hover:bg-muted disabled:opacity-50 transition-colors"
            >
              <FiRefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            {/* Create */}
            <button
              onClick={() => router.push("/seller/shipments/create")}
              className="rounded-md bg-primaryGreen px-5 py-2 text-sm font-medium text-white hover:bg-opacity-90 flex items-center gap-2 shrink-0"
            >
              <FiPlus size={16} />
              Create Shipment
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}{" "}
              <button
                onClick={fetchShipments}
                className="underline ml-2 hover:no-underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && shipments.length === 0 && (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-md bg-muted animate-pulse"
                />
              ))}
            </div>
          )}

          {/* List */}
          {(!loading || shipments.length > 0) && (
            <div className={loading ? "opacity-60 pointer-events-none" : ""}>
              <ShipmentList shipments={shipments} />
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && shipments.length === 0 && (
            <div className="py-16 text-center text-muted-foreground">
              <p className="text-lg font-medium">No shipments found</p>
              <p className="text-sm mt-1">
                {filterStatus !== "all" || searchTerm
                  ? "Try adjusting your filters."
                  : "Create your first shipment to get started."}
              </p>
              {filterStatus === "all" && !searchTerm && (
                <button
                  onClick={() => router.push("/seller/shipments/create")}
                  className="mt-4 rounded-md bg-primaryGreen px-5 py-2 text-sm font-medium text-white hover:bg-opacity-90 inline-flex items-center gap-2"
                >
                  <FiPlus size={15} />
                  Create Shipment
                </button>
              )}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <PaginationAdmin
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </main>

      <EditShipmentModal />
    </div>
  );
}
