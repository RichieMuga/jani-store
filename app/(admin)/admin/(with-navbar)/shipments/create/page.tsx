"use client";

import Image from "next/image";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiSearch,
  FiPackage,
  FiTruck,
  FiMapPin,
  FiChevronDown,
  FiCheck,
  FiLoader,
  FiAlertCircle,
  FiCalendar,
  FiDollarSign,
  FiShoppingBag,
  FiPhone,
  FiChevronRight,
  FiInfo,
} from "react-icons/fi";

// ─── Types ────────────────────────────────────────────────────────────────────

type DeliveryMode = "home" | "pickup" | "custom";

const CARRIERS = [
  { value: "CUSTOM", label: "Other Carrier" },
  { value: "DHL", label: "DHL" },
  { value: "FEDEX", label: "FedEx" },
  { value: "UPS", label: "UPS" },
  { value: "ARAMEX", label: "Aramex" },
  { value: "POSTA_KENYA", label: "Posta Kenya" },
  { value: "G4S", label: "G4S" },
  { value: "FARGO", label: "Fargo" },
  { value: "SENDY", label: "Sendy" },
  { value: "CUSTOM", label: "Other means" },
];

interface OrderUser {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
}

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  product: {
    productName: string;
    store: { storeName: string };
    images: { imageUrl: string; isCover: boolean }[];
  };
}

interface Order {
  id: string;
  orderStatus: string;
  totalPrice: number;
  orderDate: string;
  pickupStationId: string | null;
  shippingAddressId: string | null;
  user: OrderUser;
  orderItems: OrderItem[];
  shippingAddress: {
    city: string;
    region: string;
    houseNumber: string;
    phoneNumber: string;
    additionalInformation?: string | null;
  } | null;
  pickupStation: {
    stationName: string;
    address?: string;
    city?: string;
  } | null;
  shipment: unknown | null;
  payments: { paymentStatus: string; paymentMethod: string }[];
}

interface PickupStation {
  id: string;
  stationName: string;
  stationCode: string;
  city: string;
  region: string;
  address: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function customerName(user: OrderUser): string {
  if (user.firstName || user.lastName)
    return [user.firstName, user.lastName].filter(Boolean).join(" ");
  return user.name ?? user.email;
}

function initials(user: OrderUser): string {
  return customerName(user)
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function inferDeliveryMode(order: Order): DeliveryMode {
  if (order.pickupStationId || order.pickupStation) return "pickup";
  if (order.shippingAddressId || order.shippingAddress) return "home";
  return "custom";
}

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700",
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700",
];

function avatarColor(id: string): string {
  return AVATAR_COLORS[id.charCodeAt(id.length - 1) % AVATAR_COLORS.length];
}

// ─── Primitives ───────────────────────────────────────────────────────────────

function Label({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5 normal-case">*</span>}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen/50 focus:border-primaryGreen transition-colors disabled:opacity-50 ${props.className ?? ""
        }`}
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen/50 focus:border-primaryGreen transition-colors resize-none"
    />
  );
}

function SelectField({
  options,
  ...props
}: {
  options: { value: string; label: string }[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...props}
        className="w-full appearance-none rounded-lg border border-border bg-background px-3 py-2.5 pr-9 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen/50 focus:border-primaryGreen transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        size={13}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

// ─── Customer Choice Banner ───────────────────────────────────────────────────

function CustomerChoiceBanner({ order }: { order: Order }) {
  const isPickup = !!(order.pickupStationId || order.pickupStation);
  const addr = order.shippingAddress;

  if (isPickup) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/40 px-4 py-3 text-sm">
        <FiInfo size={15} className="mt-0.5 shrink-0 text-blue-500" />
        <div className="min-w-0">
          <p className="font-semibold text-blue-800 dark:text-blue-200">
            Customer chose Pickup Station
          </p>
          {order.pickupStation && (
            <p className="text-blue-700 dark:text-blue-300 mt-0.5 text-xs">
              {order.pickupStation.stationName}
              {order.pickupStation.city
                ? ` — ${order.pickupStation.city}`
                : ""}
              {order.pickupStation.address
                ? `, ${order.pickupStation.address}`
                : ""}
            </p>
          )}
          <p className="text-blue-600 dark:text-blue-400 mt-1 text-xs">
            Delivery mode has been pre-set to <strong>Pickup</strong>. Add
            carrier details and a pickup code for the customer.
          </p>
        </div>
      </div>
    );
  }

  if (addr) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/40 px-4 py-3 text-sm">
        <FiInfo size={15} className="mt-0.5 shrink-0 text-blue-500" />
        <div className="min-w-0">
          <p className="font-semibold text-blue-800 dark:text-blue-200">
            Customer chose Home Delivery
          </p>
          <p className="text-blue-700 dark:text-blue-300 mt-0.5 text-xs">
            {[addr.houseNumber, addr.city, addr.region]
              .filter(Boolean)
              .join(", ")}
            {addr.phoneNumber ? ` · ${addr.phoneNumber}` : ""}
          </p>
          <p className="text-blue-600 dark:text-blue-400 mt-1 text-xs">
            Delivery address has been pre-filled. Add carrier and tracking
            details below.
          </p>
        </div>
      </div>
    );
  }

  return null;
}

// ─── Order Card ───────────────────────────────────────────────────────────────

function OrderCard({
  order,
  selected,
  onClick,
}: {
  order: Order;
  selected: boolean;
  onClick: () => void;
}) {
  const color = avatarColor(order.id);
  const name = customerName(order.user);
  const addr = order.shippingAddress;
  const isPickup = !!(order.pickupStationId || order.pickupStation);
  const coverImage =
    order.orderItems[0]?.product?.images?.find((i) => i.isCover)?.imageUrl ??
    order.orderItems[0]?.product?.images?.[0]?.imageUrl;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-xl border-2 p-4 transition-all duration-150 group ${selected
        ? "border-primaryGreen bg-primaryGreen/5 shadow-sm"
        : "border-border bg-card hover:border-primaryGreen/40 hover:bg-muted/40"
        }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {coverImage ? (
            <Image
              src={coverImage}
              alt=""
              className="w-11 h-11 rounded-lg object-cover border border-border"
            />
          ) : (
            <div
              className={`w-11 h-11 rounded-lg flex items-center justify-center text-sm font-bold ${color}`}
            >
              {initials(order.user)}
            </div>
          )}
          {selected && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primaryGreen flex items-center justify-center shadow-sm">
              <FiCheck size={9} className="text-white" strokeWidth={3} />
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                {name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {order.user.email}
              </p>
            </div>
            <span className="text-xs font-semibold text-foreground whitespace-nowrap tabular-nums shrink-0">
              KES {Number(order.totalPrice).toLocaleString()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <FiShoppingBag size={11} />
              {order.orderItems.length} item
              {order.orderItems.length !== 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <FiCalendar size={11} />
              {formatDate(order.orderDate)}
            </span>

            {/* Delivery method badge derived from order data */}
            <span
              className={`flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-full ${isPickup
                ? "bg-violet-100 text-violet-700"
                : "bg-sky-100 text-sky-700"
                }`}
            >
              {isPickup ? (
                <>
                  <FiMapPin size={10} /> Pickup
                </>
              ) : (
                <>
                  <FiTruck size={10} /> Home
                </>
              )}
            </span>

            {addr && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <FiMapPin size={11} className="shrink-0" />
                {addr.city}
              </span>
            )}
            {order.pickupStation && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground truncate max-w-[120px]">
                <FiMapPin size={11} className="shrink-0" />
                {order.pickupStation.stationName}
              </span>
            )}
            {addr?.phoneNumber && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <FiPhone size={11} />
                {addr.phoneNumber}
              </span>
            )}
          </div>

          {order.orderItems.length > 0 && (
            <p className="mt-1.5 text-xs text-muted-foreground truncate">
              {order.orderItems
                .slice(0, 2)
                .map((i) => `${i.product.productName} ×${i.quantity}`)
                .join(", ")}
              {order.orderItems.length > 2 &&
                ` +${order.orderItems.length - 2} more`}
            </p>
          )}
        </div>

        <FiChevronRight
          size={14}
          className={`shrink-0 mt-1 transition-colors ${selected
            ? "text-primaryGreen"
            : "text-muted-foreground group-hover:text-foreground"
            }`}
        />
      </div>
    </button>
  );
}

// ─── Order Browser ────────────────────────────────────────────────────────────

function OrderBrowser({
  selected,
  onSelect,
}: {
  selected: Order | null;
  onSelect: (o: Order) => void;
}) {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchOrders = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "30",
        status: "PROCESSING",
      });
      if (q.trim()) params.set("search", q.trim());
      const res = await fetch(`/api/orders/seller?${params}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      const filtered = (json.data as Order[]).filter((o) => !o.shipment);
      setOrders(filtered);
      setTotal(json.pagination?.total ?? filtered.length);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders("");
  }, [fetchOrders]);

  const handleQuery = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setQuery(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchOrders(v), 380);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-5 pb-4 border-b border-border shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Ready to Ship
            </h2>
            {!loading && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {total} paid order{total !== 1 ? "s" : ""} awaiting shipment
              </p>
            )}
          </div>
          {selected && (
            <span className="flex items-center gap-1 text-xs font-medium text-primaryGreen bg-primaryGreen/10 px-2.5 py-1 rounded-full">
              <FiCheck size={10} strokeWidth={3} />1 selected
            </span>
          )}
        </div>

        <div className="relative">
          <FiSearch
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={handleQuery}
            placeholder="Search customer, order ID…"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen/50 focus:border-primaryGreen transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {loading && (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-border p-4 animate-pulse"
              >
                <div className="flex gap-3">
                  <div className="w-11 h-11 rounded-lg bg-muted shrink-0" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 bg-muted rounded w-2/3" />
                    <div className="h-2.5 bg-muted rounded w-1/2" />
                    <div className="h-2.5 bg-muted rounded w-3/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 gap-3 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <FiPackage size={20} className="text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                No orders found
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {query
                  ? "Try a different search"
                  : "No paid unshipped orders available"}
              </p>
            </div>
          </div>
        )}

        {!loading &&
          orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              selected={selected?.id === order.id}
              onClick={() => onSelect(order)}
            />
          ))}
      </div>
    </div>
  );
}

// ─── Form default state ───────────────────────────────────────────────────────

const DEFAULT_FORM = {
  carrier: "CUSTOM",
  carrierName: "",
  trackingNumber: "",
  estimatedDelivery: "",
  shippedAt: "",
  deliveryAddress: "",
  deliveryNotes: "",
  shippingCost: "",
  insuranceCost: "",
  weight: "",
  dimensions: "",
  packageCount: "1",
  notes: "",
  pickupStationId: "",
  pickupCode: "",
};

type FormState = typeof DEFAULT_FORM;

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CreateShipmentPage() {
  const router = useRouter();

  const [mode, setMode] = useState<DeliveryMode>("home");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [pickupStations, setPickupStations] = useState<PickupStation[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Auto-detect mode + pre-fill form fields when an order is selected
  useEffect(() => {
    if (!selectedOrder) return;

    const inferredMode = inferDeliveryMode(selectedOrder);
    setMode(inferredMode);

    if (inferredMode === "pickup") {
      setForm((f) => ({
        ...f,
        pickupStationId: selectedOrder.pickupStationId ?? "",
        deliveryAddress: "",
        deliveryNotes: "",
      }));
    } else if (inferredMode === "home" && selectedOrder.shippingAddress) {
      const a = selectedOrder.shippingAddress;
      setForm((f) => ({
        ...f,
        deliveryAddress: [
          a.houseNumber,
          a.city,
          a.region,
          a.additionalInformation,
        ]
          .filter(Boolean)
          .join(", "),
        pickupStationId: "",
        pickupCode: "",
      }));
    }
  }, [selectedOrder]);

  // Fetch pickup stations lazily — only when the pickup mode is active
  useEffect(() => {
    if (mode !== "pickup" || pickupStations.length > 0) return;
    fetch("/api/pickup-stations?limit=100")
      .then((r) => r.json())
      .then((j) => setPickupStations(j.data ?? []))
      .catch(() => { });
  }, [mode, pickupStations.length]);

  const set = (k: keyof FormState, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    setForm(DEFAULT_FORM);
    setError(null);
  };

  const handleDeselectOrder = () => {
    setSelectedOrder(null);
    setForm(DEFAULT_FORM);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) {
      setError("Please select an order first.");
      return;
    }
    if (!form.shippingCost) {
      setError("Shipping cost is required.");
      return;
    }
    if (mode === "custom" && !form.carrierName) {
      setError("Carrier name is required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const base = {
        orderId: selectedOrder.id,
        carrier: mode === "custom" ? "CUSTOM" : form.carrier,
        shippingCost: Number(form.shippingCost),
        packageCount: Number(form.packageCount) || 1,
        ...(form.estimatedDelivery && {
          estimatedDelivery: new Date(form.estimatedDelivery).toISOString(),
        }),
        ...(form.notes && { notes: form.notes }),
      };

      let payload: Record<string, unknown>;

      if (mode === "pickup") {
        payload = {
          ...base,
          isPickup: true,
          ...(form.pickupStationId && {
            pickupStationId: form.pickupStationId,
          }),
          ...(form.pickupCode && { pickupCode: form.pickupCode }),
        };
      } else if (mode === "custom") {
        payload = {
          ...base,
          carrierName: form.carrierName,
          ...(form.trackingNumber && { trackingNumber: form.trackingNumber }),
          ...(form.deliveryAddress && {
            deliveryAddress: form.deliveryAddress,
          }),
          ...(form.deliveryNotes && { deliveryNotes: form.deliveryNotes }),
        };
      } else {
        payload = {
          ...base,
          ...(form.trackingNumber && { trackingNumber: form.trackingNumber }),
          ...(form.shippedAt && {
            shippedAt: new Date(form.shippedAt).toISOString(),
          }),
          ...(form.deliveryAddress && {
            deliveryAddress: form.deliveryAddress,
          }),
          ...(form.deliveryNotes && { deliveryNotes: form.deliveryNotes }),
          ...(form.insuranceCost && {
            insuranceCost: Number(form.insuranceCost),
          }),
          ...(form.weight && { weight: Number(form.weight) }),
          ...(form.dimensions && { dimensions: form.dimensions }),
        };
      }

      const res = await fetch("/api/shipments/seller", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed to create shipment");

      setDone(true);
      setTimeout(() => router.push("/seller/shipments"), 1600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primaryGreen/15 flex items-center justify-center mx-auto">
            <FiCheck size={32} className="text-primaryGreen" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">
            Shipment Created!
          </h2>
          <p className="text-sm text-muted-foreground">
            Redirecting back to shipments…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Top bar */}
      <header className="z-30 border-b border-border bg-background/90 backdrop-blur-sm px-6 py-3 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/seller/shipments")}
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <FiArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-base font-semibold text-foreground leading-none">
              Create Shipment
            </h1>
            {selectedOrder ? (
              <p className="text-xs text-muted-foreground mt-0.5">
                #{selectedOrder.id.slice(-8).toUpperCase()} ·{" "}
                {customerName(selectedOrder.user)}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground mt-0.5">
                Select an order to begin
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push("/seller/shipments")}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="create-shipment-form"
            disabled={submitting || !selectedOrder}
            className="rounded-lg bg-primaryGreen px-5 py-2 text-sm font-semibold text-white hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
          >
            {submitting && <FiLoader size={14} className="animate-spin" />}
            {submitting ? "Creating…" : "Create Shipment"}
          </button>
        </div>
      </header>

      {/* Split body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left — order browser */}
        <aside className="w-[380px] shrink-0 border-r border-border flex flex-col overflow-hidden bg-muted/20">
          <OrderBrowser
            selected={selectedOrder}
            onSelect={handleSelectOrder}
          />
        </aside>

        {/* Right — shipment form */}
        <main className="flex-1 overflow-y-auto">
          <form id="create-shipment-form" onSubmit={handleSubmit}>
            <div className="max-w-xl mx-auto px-8 py-8 space-y-8">

              {!selectedOrder && (
                <div className="rounded-xl border-2 border-dashed border-border p-10 text-center mt-4">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                    <FiTruck size={20} className="text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    No order selected
                  </p>
                  <p className="text-xs text-muted-foreground mt-1.5 max-w-[220px] mx-auto">
                    Pick a paid order from the left panel to configure shipment
                    details
                  </p>
                </div>
              )}

              {selectedOrder && (
                <>
                  {/* Order summary chip */}
                  <div className="rounded-xl border border-primaryGreen/30 bg-primaryGreen/5 p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${avatarColor(
                          selectedOrder.id
                        )}`}
                      >
                        {initials(selectedOrder.user)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          {customerName(selectedOrder.user)}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          #{selectedOrder.id.slice(-10).toUpperCase()} ·{" "}
                          {selectedOrder.orderItems.length} item(s) · KES{" "}
                          {Number(selectedOrder.totalPrice).toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDeselectOrder}
                        className="text-xs text-muted-foreground hover:text-foreground underline shrink-0"
                      >
                        Change
                      </button>
                    </div>
                  </div>

                  {/* Shows customer's original shipping choice */}
                  <CustomerChoiceBanner order={selectedOrder} />

                  {/* Delivery method — auto-selected, seller can override */}
                  <Section title="Delivery Method">
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            m: "home",
                            label: "Home Delivery",
                            icon: <FiTruck size={17} />,
                          },
                          {
                            m: "pickup",
                            label: "Pickup Station",
                            icon: <FiMapPin size={17} />,
                          },
                          {
                            m: "custom",
                            label: "Custom Carrier",
                            icon: <FiPackage size={17} />,
                          },
                        ] as {
                          m: DeliveryMode;
                          label: string;
                          icon: React.ReactNode;
                        }[]
                      ).map(({ m, label, icon }) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMode(m)}
                          className={`flex flex-col items-center gap-2 rounded-xl border-2 px-3 py-4 text-xs font-semibold transition-all ${mode === m
                            ? "border-primaryGreen bg-primaryGreen/8 text-primaryGreen"
                            : "border-border text-muted-foreground hover:border-primaryGreen/40 hover:text-foreground"
                            }`}
                        >
                          {icon}
                          <span className="text-center leading-tight">
                            {label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </Section>

                  {/* Carrier */}
                  <Section title="Carrier Details">
                    <div className="grid grid-cols-2 gap-3">
                      {mode === "custom" ? (
                        <div className="col-span-2">
                          <Label required>Carrier Name</Label>
                          <Input
                            placeholder="e.g. My Local Courier"
                            value={form.carrierName}
                            onChange={(e) => set("carrierName", e.target.value)}
                          />
                        </div>
                      ) : (
                        <div>
                          <Label required>Carrier</Label>
                          <SelectField
                            value={form.carrier}
                            onChange={(e) => set("carrier", e.target.value)}
                            options={CARRIERS}
                          />
                        </div>
                      )}
                      {mode !== "pickup" && (
                        <div>
                          <Label>Tracking Number</Label>
                          <Input
                            placeholder="TRK123456789"
                            value={form.trackingNumber}
                            onChange={(e) =>
                              set("trackingNumber", e.target.value)
                            }
                          />
                        </div>
                      )}
                    </div>
                  </Section>

                  {/* Pickup or delivery details */}
                  <Section
                    title={
                      mode === "pickup" ? "Pickup Details" : "Delivery Details"
                    }
                  >
                    {mode === "pickup" ? (
                      <div className="space-y-3">
                        <div>
                          <Label>Pickup Station</Label>
                          <SelectField
                            value={form.pickupStationId}
                            onChange={(e) =>
                              set("pickupStationId", e.target.value)
                            }
                            options={[
                              { value: "", label: "Select a station…" },
                              ...pickupStations.map((s) => ({
                                value: s.id,
                                label: `${s.stationName} — ${s.city}`,
                              })),
                            ]}
                          />
                          {selectedOrder.pickupStation && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Pre-filled from order:{" "}
                              <span className="font-medium">
                                {selectedOrder.pickupStation.stationName}
                              </span>
                            </p>
                          )}
                        </div>
                        <div>
                          <Label>Pickup Code</Label>
                          <Input
                            placeholder="e.g. PKP-12345"
                            value={form.pickupCode}
                            onChange={(e) => set("pickupCode", e.target.value)}
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Shown to customer for collection
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <Label>Delivery Address</Label>
                          <Input
                            placeholder="e.g. 123 Main St, Nairobi"
                            value={form.deliveryAddress}
                            onChange={(e) =>
                              set("deliveryAddress", e.target.value)
                            }
                          />
                          {selectedOrder.shippingAddress && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Pre-filled from order
                            </p>
                          )}
                        </div>
                        <div>
                          <Label>Delivery Notes</Label>
                          <Textarea
                            placeholder="e.g. Call on arrival, leave at gate…"
                            value={form.deliveryNotes}
                            onChange={(e) =>
                              set("deliveryNotes", e.target.value)
                            }
                          />
                        </div>
                      </div>
                    )}
                  </Section>

                  {/* Schedule */}
                  <Section title="Schedule">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Estimated Delivery</Label>
                        <Input
                          type="datetime-local"
                          value={form.estimatedDelivery}
                          onChange={(e) =>
                            set("estimatedDelivery", e.target.value)
                          }
                        />
                      </div>
                      {mode === "home" && (
                        <div>
                          <Label>Shipped At</Label>
                          <Input
                            type="datetime-local"
                            value={form.shippedAt}
                            onChange={(e) => set("shippedAt", e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  </Section>

                  {/* Costs & package */}
                  <Section title="Package & Costs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label required>Shipping Cost (KES)</Label>
                        <div className="relative">
                          <FiDollarSign
                            size={13}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <Input
                            type="number"
                            min="0"
                            placeholder="500"
                            className="pl-8"
                            value={form.shippingCost}
                            onChange={(e) =>
                              set("shippingCost", e.target.value)
                            }
                          />
                        </div>
                      </div>

                      {mode === "home" && (
                        <div>
                          <Label>Insurance Cost (KES)</Label>
                          <div className="relative">
                            <FiDollarSign
                              size={13}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                            />
                            <Input
                              type="number"
                              min="0"
                              placeholder="50"
                              className="pl-8"
                              value={form.insuranceCost}
                              onChange={(e) =>
                                set("insuranceCost", e.target.value)
                              }
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <Label>Package Count</Label>
                        <Input
                          type="number"
                          min="1"
                          value={form.packageCount}
                          onChange={(e) => set("packageCount", e.target.value)}
                        />
                      </div>

                      {mode === "home" && (
                        <>
                          <div>
                            <Label>Weight (kg)</Label>
                            <Input
                              type="number"
                              min="0"
                              step="0.1"
                              placeholder="2.5"
                              value={form.weight}
                              onChange={(e) => set("weight", e.target.value)}
                            />
                          </div>
                          <div className="col-span-2">
                            <Label>Dimensions</Label>
                            <Input
                              placeholder="e.g. 30x20x15cm"
                              value={form.dimensions}
                              onChange={(e) =>
                                set("dimensions", e.target.value)
                              }
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <div>
                      <Label>Internal Notes</Label>
                      <Textarea
                        placeholder="e.g. Fragile items, handle with care…"
                        value={form.notes}
                        onChange={(e) => set("notes", e.target.value)}
                      />
                    </div>
                  </Section>

                  {error && (
                    <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                      <FiAlertCircle size={15} className="mt-0.5 shrink-0" />
                      {error}
                    </div>
                  )}
                </>
              )}
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
