"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import {
  FiArrowLeft,
  FiRefreshCw,
  FiPackage,
  FiMapPin,
  FiUser,
  FiCalendar,
  FiTruck,
  FiTag,
  FiBox,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiInfo,
} from "react-icons/fi";

// ─── Types (reuse from dashboard or import from shared types file) ─────────────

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

interface ShipmentUser {
  id: string;
  email: string;
  name: string | null;
  phone_number: string | null;
}

interface ShipmentProduct {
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

interface ShipmentOrderItem {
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

interface ShipmentOrder {
  id: string;
  userId: string;
  orderDate: string;
  shippingAddressId: string | null;
  pickupStationId: string | null;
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

interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  location: string | null;
  description: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

interface Shipment {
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
  pickupAddress: string | null;
  pickupDate: string | null;
  deliveryAddress: string | null;
  deliveryNotes: string | null;
  signature: string | null;
  receivedBy: string | null;
  shippingCost: string;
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
  _count: { trackingEvents: number };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  ShipmentStatus,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  PENDING: {
    label: "Pending",
    color: "text-yellow-600",
    bg: "bg-yellow-50 border-yellow-200",
    icon: <FiClock size={14} />,
  },
  PICKED_UP: {
    label: "Picked Up",
    color: "text-blue-600",
    bg: "bg-blue-50 border-blue-200",
    icon: <FiPackage size={14} />,
  },
  IN_TRANSIT: {
    label: "In Transit",
    color: "text-indigo-600",
    bg: "bg-indigo-50 border-indigo-200",
    icon: <FiTruck size={14} />,
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    color: "text-orange-600",
    bg: "bg-orange-50 border-orange-200",
    icon: <FiTruck size={14} />,
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-green-600",
    bg: "bg-green-50 border-green-200",
    icon: <FiCheckCircle size={14} />,
  },
  FAILED: {
    label: "Failed",
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
    icon: <FiAlertCircle size={14} />,
  },
  RETURNED: {
    label: "Returned",
    color: "text-purple-600",
    bg: "bg-purple-50 border-purple-200",
    icon: <FiAlertCircle size={14} />,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-gray-500",
    bg: "bg-gray-50 border-gray-200",
    icon: <FiXCircle size={14} />,
  },
};

const ORDERED_STATUSES: ShipmentStatus[] = [
  "PENDING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

function formatDate(iso: string | null, fallback = "—") {
  if (!iso) return fallback;
  return new Date(iso).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatCurrency(value: string) {
  const num = parseFloat(value);
  if (isNaN(num)) return "KES —";
  return `KES ${num.toLocaleString("en-KE", { minimumFractionDigits: 2 })}`;
}

function StatusBadge({ status }: { status: ShipmentStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${cfg.color} ${cfg.bg}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-6 space-y-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wide">
        <span className="text-primaryGreen">{icon}</span>
        {title}
      </h2>
      {children}
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:items-start">
      <span className="text-xs text-muted-foreground shrink-0 w-44">
        {label}
      </span>
      <span
        className={`text-sm text-foreground text-right ${mono ? "font-mono" : "font-medium"}`}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

// ─── Progress stepper ─────────────────────────────────────────────────────────

function ShipmentProgress({ status }: { status: ShipmentStatus }) {
  const isTerminal = ["FAILED", "RETURNED", "CANCELLED"].includes(status);
  const activeIdx = ORDERED_STATUSES.indexOf(status);

  if (isTerminal) {
    const cfg = STATUS_CONFIG[status];
    return (
      <div
        className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${cfg.bg}`}
      >
        <span className={cfg.color}>{cfg.icon}</span>
        <span className={`text-sm font-semibold ${cfg.color}`}>
          Shipment {cfg.label}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0 w-full overflow-x-auto pb-1">
      {ORDERED_STATUSES.map((s, idx) => {
        const isDone = idx < activeIdx;
        const isActive = idx === activeIdx;
        const cfg = STATUS_CONFIG[s];
        return (
          <div key={s} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${isDone
                    ? "border-primaryGreen bg-primaryGreen text-white"
                    : isActive
                      ? "border-primaryGreen bg-background text-primaryGreen"
                      : "border-border bg-background text-muted-foreground"
                  }`}
              >
                {isDone ? (
                  <FiCheckCircle size={14} />
                ) : (
                  <span className="text-[10px] font-bold">{idx + 1}</span>
                )}
              </div>
              <span
                className={`text-[10px] font-medium text-center leading-tight ${isActive
                    ? "text-primaryGreen"
                    : isDone
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
              >
                {cfg.label}
              </span>
            </div>
            {idx < ORDERED_STATUSES.length - 1 && (
              <div
                className={`h-0.5 flex-1 mx-1 mt-[-14px] transition-colors ${idx < activeIdx ? "bg-primaryGreen" : "bg-border"
                  }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ShipmentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const shipmentId = params?.shipmentId as string;

  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  console.log("params:", params);
  console.log("shipmentId:", shipmentId);

  const fetchShipment = useCallback(async () => {
    if (!shipmentId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/shipments/seller/${shipmentId}`);
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const json = await res.json();
      // API returns { data: [...] } — take first item
      const item = Array.isArray(json.data) ? json.data[0] : json.data;
      setShipment(item ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shipment");
    } finally {
      setLoading(false);
    }
  }, [shipmentId]);

  useEffect(() => {
    fetchShipment();
  }, [fetchShipment]);

  // ── Loading skeleton ──
  if (loading && !shipment) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8 space-y-6">
          <div className="h-8 w-48 rounded-md bg-muted animate-pulse" />
          <div className="h-32 rounded-xl bg-muted animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8 space-y-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <FiArrowLeft size={16} /> Back to Shipments
          </button>
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-6 py-8 text-center">
            <FiAlertCircle
              size={32}
              className="mx-auto text-destructive mb-3"
            />
            <p className="text-sm font-medium text-destructive">{error}</p>
            <button
              onClick={fetchShipment}
              className="mt-4 rounded-md bg-primaryGreen px-5 py-2 text-sm font-medium text-white hover:bg-opacity-90"
            >
              Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!shipment) return null;

  const { order } = shipment;
  const coverImage = order.orderItems
    .flatMap((i) => i.product.images)
    .find((img) => img.isCover);

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 space-y-6">
        {/* ── Header ── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="rounded-md border border-border p-2 text-muted-foreground hover:bg-muted transition-colors"
            >
              <FiArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-foreground leading-tight">
                Shipment Details
              </h1>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                {shipment.id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={shipment.status} />
            <button
              onClick={fetchShipment}
              disabled={loading}
              title="Refresh"
              className="rounded-md border border-border px-3 py-2 text-muted-foreground hover:bg-muted disabled:opacity-50 transition-colors"
            >
              <FiRefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* ── Progress tracker ── */}
        <div className="rounded-xl border border-border bg-background p-6 space-y-4">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide flex items-center gap-2">
            <span className="text-primaryGreen">
              <FiTruck size={15} />
            </span>
            Shipment Progress
          </h2>
          <ShipmentProgress status={shipment.status} />
        </div>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Shipment Info */}
          <Section title="Shipment Info" icon={<FiPackage size={15} />}>
            <div className="space-y-3 divide-y divide-border">
              <div className="space-y-3">
                <Row label="Shipment ID" value={shipment.shipmentId} mono />
                <Row
                  label="Tracking Number"
                  value={
                    shipment.trackingNumber ?? (
                      <span className="text-muted-foreground text-xs italic">
                        Not assigned
                      </span>
                    )
                  }
                  mono
                />
                <Row
                  label="Carrier"
                  value={shipment.carrierName ?? shipment.carrier}
                />
                <Row label="Package Count" value={shipment.packageCount} />
                <Row label="Weight" value={shipment.weight ?? "—"} />
                <Row label="Dimensions" value={shipment.dimensions ?? "—"} />
              </div>
              <div className="space-y-3 pt-3">
                <Row
                  label="Shipping Cost"
                  value={formatCurrency(shipment.shippingCost)}
                />
                <Row
                  label="Insurance Cost"
                  value={formatCurrency(shipment.insuranceCost)}
                />
              </div>
              {shipment.notes && (
                <div className="pt-3">
                  <p className="text-xs text-muted-foreground mb-1">Notes</p>
                  <p className="text-sm text-foreground bg-muted rounded-md px-3 py-2">
                    {shipment.notes}
                  </p>
                </div>
              )}
            </div>
          </Section>

          {/* Dates */}
          <Section title="Dates & Timeline" icon={<FiCalendar size={15} />}>
            <div className="space-y-3">
              <Row label="Created At" value={formatDate(shipment.createdAt)} />
              <Row label="Shipped At" value={formatDate(shipment.shippedAt)} />
              <Row
                label="Estimated Delivery"
                value={formatDate(shipment.estimatedDelivery)}
              />
              <Row
                label="Actual Delivery"
                value={formatDate(shipment.actualDelivery)}
              />
              {shipment.isPickup && (
                <>
                  <Row
                    label="Pickup Date"
                    value={formatDate(shipment.pickupDate)}
                  />
                  <Row
                    label="Picked Up At"
                    value={formatDate(shipment.pickedUpAt)}
                  />
                </>
              )}
              {shipment.lastRescheduledAt && (
                <Row
                  label={`Rescheduled (×${shipment.rescheduleCount})`}
                  value={formatDate(shipment.lastRescheduledAt)}
                />
              )}
            </div>
          </Section>

          {/* Delivery / Pickup */}
          <Section
            title={shipment.isPickup ? "Pickup Details" : "Delivery Details"}
            icon={<FiMapPin size={15} />}
          >
            <div className="space-y-3">
              {shipment.isPickup ? (
                <>
                  <Row
                    label="Pickup Code"
                    value={shipment.pickupCode ?? "—"}
                    mono
                  />
                  <Row label="Pickup By" value={shipment.pickupBy ?? "—"} />
                  <Row
                    label="Pickup Address"
                    value={shipment.pickupAddress ?? "—"}
                  />
                </>
              ) : (
                <>
                  <Row
                    label="Delivery Address"
                    value={shipment.deliveryAddress ?? "—"}
                  />
                  {order.shippingAddress && (
                    <>
                      <Row
                        label="City / Region"
                        value={`${order.shippingAddress.city}, ${order.shippingAddress.region}`}
                      />
                      <Row
                        label="House Number"
                        value={order.shippingAddress.houseNumber}
                      />
                      <Row
                        label="Phone"
                        value={order.shippingAddress.phoneNumber}
                      />
                      {order.shippingAddress.additionalInformation && (
                        <Row
                          label="Additional Info"
                          value={order.shippingAddress.additionalInformation}
                        />
                      )}
                    </>
                  )}
                  <Row
                    label="Delivery Notes"
                    value={shipment.deliveryNotes ?? "—"}
                  />
                  <Row label="Received By" value={shipment.receivedBy ?? "—"} />
                  <Row label="Signature" value={shipment.signature ?? "—"} />
                </>
              )}
            </div>
          </Section>

          {/* Customer */}
          <Section title="Customer" icon={<FiUser size={15} />}>
            <div className="space-y-3">
              <Row label="Name" value={order.user.name ?? "—"} />
              <Row label="Email" value={order.user.email} />
              <Row label="Phone" value={order.user.phone_number ?? "—"} />
              <Row label="User ID" value={order.user.id} mono />
            </div>
          </Section>
        </div>

        {/* ── Order Summary ── */}
        <Section title="Order Summary" icon={<FiTag size={15} />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Order ID", value: order.id, mono: true },
              { label: "Order Date", value: formatDate(order.orderDate) },
              { label: "Order Status", value: order.orderStatus },
              { label: "Total Price", value: formatCurrency(order.totalPrice) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-muted px-4 py-3 space-y-1"
              >
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p
                  className={`text-sm font-semibold text-foreground ${item.mono ? "font-mono" : ""}`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
            <Row label="Shipping" value={formatCurrency(order.shippingCost)} />
            <Row label="Tax" value={formatCurrency(order.tax)} />
            <Row
              label="Discount"
              value={formatCurrency(order.discountAmount)}
            />
          </div>
        </Section>

        {/* ── Order Items ── */}
        <Section title="Order Items" icon={<FiBox size={15} />}>
          <div className="space-y-3">
            {order.orderItems.map((item) => {
              const cover = item.product.images.find((img) => img.isCover);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-lg border border-border bg-muted/40 px-4 py-3"
                >
                  {cover ? (
                    <Image
                      src={cover.imageUrl}
                      alt={item.product.productName}
                      className="w-14 h-14 rounded-md object-cover shrink-0 border border-border"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-md bg-muted flex items-center justify-center shrink-0 border border-border">
                      <FiPackage size={20} className="text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {item.product.productName}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">
                      {item.orderItemId}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(item.totalPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        {/* ── Tracking Events ── */}
        <Section title="Tracking History" icon={<FiClock size={15} />}>
          {shipment.trackingEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No tracking events recorded yet.
            </p>
          ) : (
            <div className="relative pl-5">
              {/* Vertical line */}
              <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
              <div className="space-y-5">
                {[...shipment.trackingEvents]
                  .sort(
                    (a, b) =>
                      new Date(b.timestamp).getTime() -
                      new Date(a.timestamp).getTime(),
                  )
                  .map((event, idx) => {
                    const cfg = STATUS_CONFIG[event.status];
                    const isLatest = idx === 0;
                    return (
                      <div key={event.id} className="relative flex gap-4">
                        {/* Dot */}
                        <div
                          className={`absolute -left-5 mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${isLatest
                              ? "border-primaryGreen bg-primaryGreen text-white"
                              : "border-border bg-background text-muted-foreground"
                            }`}
                        >
                          <span className={isLatest ? "text-white" : cfg.color}>
                            {isLatest ? (
                              <FiCheckCircle size={8} />
                            ) : (
                              <FiClock size={8} />
                            )}
                          </span>
                        </div>
                        <div className="flex-1 space-y-1 pb-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={event.status} />
                            {event.location && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <FiMapPin size={11} />
                                {event.location}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-foreground">
                            {event.description}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(event.timestamp)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </Section>

        {/* ── Return Info (conditional) ── */}
        {shipment.returnRequested && (
          <Section title="Return Information" icon={<FiInfo size={15} />}>
            <div className="space-y-3">
              <Row
                label="Return Requested At"
                value={formatDate(shipment.returnRequestedAt)}
              />
              <Row label="Return Reason" value={shipment.returnReason ?? "—"} />
              <Row
                label="Return Approved"
                value={shipment.returnApproved ? "Yes" : "No"}
              />
              {shipment.returnApproved && (
                <>
                  <Row
                    label="Approved At"
                    value={formatDate(shipment.returnApprovedAt)}
                  />
                  <Row
                    label="Return Tracking #"
                    value={shipment.returnTrackingNumber ?? "—"}
                    mono
                  />
                </>
              )}
            </div>
          </Section>
        )}
      </main>
    </div>
  );
}
