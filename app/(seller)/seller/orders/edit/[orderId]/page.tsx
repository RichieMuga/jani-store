"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  FiArrowLeft,
  FiSave,
  FiX,
  FiShoppingBag,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import { Loader2 } from "lucide-react";
import { useStore } from "@/hooks/use-store";

// ── Types ──────────────────────────────────────────────────────────────────
const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  product: {
    productName: string;
    SKU: string | null;
    images: { imageUrl: string; isCover?: boolean }[];
    store?: { storeName: string }; // optional — API may not always populate it
  };
}

interface Order {
  id: string;
  orderStatus: OrderStatus;
  orderDate: string;
  totalPrice: string;
  subtotal: string;
  shippingCost: string;
  tax: string;
  discountAmount: string;
  user: {
    id: string;
    email: string;
    name: string;
    firstName: string;
  };
  orderItems: OrderItem[];
  shippingAddress: {
    id?: string;
    city?: string;
    region?: string;
    addressLine?: string;
  } | null;
  shipment: {
    deliveryMode?: string;
    trackingNumber?: string;
    ETA?: string;
  } | null;
  payments: {
    paymentStatus: string;
    paymentMethod: string;
    amount: string;
    currency: string;
  }[];
  note?: string | null;
}

// ── Helpers ────────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PROCESSING: "bg-blue-50 text-blue-700 border-blue-200",
  SHIPPED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  DELIVERED: "bg-green-50 text-green-700 border-green-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

// ── Sub-components ─────────────────────────────────────────────────────────
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
      {children}
    </h2>
  );
}

function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">
        {label}
      </label>
      <div className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 min-h-[44px] flex items-center">
        {value}
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function OrderEdit() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.orderId as string;

  // ── useStore hook — gives us the seller's store as fallback ──
  const { store: sellerStore } = useStore();

  // fetch state
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // form state (only editable fields)
  const [orderStatus, setOrderStatus] = useState<OrderStatus>("PENDING");
  const [shippingAddressId, setShippingAddressId] = useState<string>("");

  // submit state
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // ── Fetch order ──
  useEffect(() => {
    if (!orderId) return;
    const fetch_ = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        if (!res.ok) throw new Error("Failed to fetch order");
        const json = await res.json();
        const data: Order = json.data;
        setOrder(data);
        setOrderStatus(data.orderStatus);
        setShippingAddressId(data.shippingAddress?.id ?? "");
      } catch (err) {
        console.error(err);
        setFetchError("Could not load order. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetch_();
  }, [orderId]);

  // ── Save handler ──
  const handleSave = async () => {
    if (!order) return;
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const body: Record<string, string | null> = { orderStatus };
      if (shippingAddressId) body.shippingAddressId = shippingAddressId;
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Failed to update order");
      }
      const json = await res.json();
      setOrder((prev) =>
        prev
          ? { ...prev, ...json.data, orderStatus: json.data.orderStatus }
          : prev,
      );
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        router.push("/seller/orders");
      }, 1500);
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ── Loading ──
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3 text-gray-400">
        <Loader2 className="h-8 w-8 animate-spin text-primaryGreen" />
        <p className="text-sm">Loading order…</p>
      </div>
    );
  }

  // ── Fetch error ──
  if (fetchError || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 text-center px-6">
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center">
          <FiAlertCircle className="w-6 h-6 text-red-400" />
        </div>
        <p className="text-sm font-medium text-red-500">
          {fetchError ?? "Order not found"}
        </p>
        <button
          onClick={() => router.back()}
          className="px-5 py-2 bg-primaryGreen text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  const shortId = order.id.slice(-8).toUpperCase();
  const totalItems = order.orderItems.reduce((s, i) => s + i.quantity, 0);
  const isDirty =
    orderStatus !== order.orderStatus ||
    shippingAddressId !== (order.shippingAddress?.id ?? "");

  const coverImage = (item: OrderItem) =>
    item.product.images.find((img) => img.isCover)?.imageUrl ??
    item.product.images[0]?.imageUrl ??
    null;

  // Resolve store name: item's store → seller's store from hook → fallback
  const resolveStoreName = (item: OrderItem): string =>
    item.product.store?.storeName ?? sellerStore?.storeName ?? "Your Store";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Sticky Header ── */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 py-3">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <FiArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <div className="text-center">
            <h1 className="text-base font-bold text-gray-900">Edit Order</h1>
            <p className="text-xs text-gray-400">#{shortId}</p>
          </div>
          {/* current status badge */}
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${STATUS_COLORS[order.orderStatus] ??
              "bg-gray-100 text-gray-600 border-gray-200"
              }`}
          >
            {order.orderStatus}
          </span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Success banner */}
        {saveSuccess && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm font-medium">
            <FiCheckCircle className="w-4 h-4 shrink-0" />
            Order updated successfully.
          </div>
        )}

        {/* Error banner */}
        {saveError && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm font-medium">
            <FiAlertCircle className="w-4 h-4 shrink-0" />
            {saveError}
          </div>
        )}

        {/* ── Customer Info (read-only) ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <SectionTitle>Customer Info</SectionTitle>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-9 h-9 rounded-full bg-primaryGreen/10 flex items-center justify-center shrink-0">
              <span className="text-primaryGreen font-bold text-sm">
                {order.user.firstName?.[0]?.toUpperCase() ?? "?"}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {order.user.name}
              </p>
              <p className="text-xs text-gray-400">{order.user.email}</p>
            </div>
          </div>
          <ReadOnlyField
            label="Total Items"
            value={`${totalItems} item${totalItems !== 1 ? "s" : ""}`}
          />
        </div>

        {/* ── Order Status (editable) ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <SectionTitle>Order Status</SectionTitle>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">
              Status
            </label>
            <select
              value={orderStatus}
              onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-primaryGreen/30 focus:border-primaryGreen transition-colors appearance-none cursor-pointer"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1 pl-1">
              Changing status to PROCESSING, DELIVERED, or CANCELLED will notify
              the customer.
            </p>
          </div>
        </div>

        {/* ── Delivery Info (read-only + optional address id) ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <SectionTitle>Delivery Info</SectionTitle>
          {order.shipment?.deliveryMode && (
            <ReadOnlyField
              label="Delivery Mode"
              value={order.shipment.deliveryMode}
            />
          )}
          {order.shipment?.ETA && (
            <ReadOnlyField label="ETA" value={order.shipment.ETA} />
          )}
          {order.shipment?.trackingNumber && (
            <ReadOnlyField
              label="Tracking #"
              value={order.shipment.trackingNumber}
            />
          )}
          {order.shippingAddress && (
            <ReadOnlyField
              label="Current Address"
              value={[
                order.shippingAddress.addressLine,
                order.shippingAddress.city,
                order.shippingAddress.region,
              ]
                .filter(Boolean)
                .join(", ")}
            />
          )}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">
              Update Shipping Address ID
            </label>
            <input
              type="text"
              value={shippingAddressId}
              onChange={(e) => setShippingAddressId(e.target.value)}
              placeholder="Leave blank to keep current address"
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-primaryGreen/30 focus:border-primaryGreen transition-colors"
            />
          </div>
        </div>

        {/* ── Price summary (read-only) ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <SectionTitle>Price Summary</SectionTitle>
          <div className="space-y-2.5">
            {[
              { label: "Subtotal", value: `KES ${order.subtotal}` },
              { label: "Shipping", value: `KES ${order.shippingCost}` },
              ...(parseFloat(order.tax) > 0
                ? [{ label: "Tax", value: `KES ${order.tax}` }]
                : []),
              ...(parseFloat(order.discountAmount) > 0
                ? [{ label: "Discount", value: `−KES ${order.discountAmount}` }]
                : []),
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex justify-between text-sm text-gray-500"
              >
                <span>{label}</span>
                <span>{value}</span>
              </div>
            ))}
            <div className="flex justify-between text-base font-bold text-gray-900 pt-3 border-t border-gray-100">
              <span>Total</span>
              <span>KES {order.totalPrice}</span>
            </div>
          </div>
        </div>

        {/* ── Order Items (read-only) ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <div>
            <SectionTitle>Order Items</SectionTitle>
            <p className="text-xs text-gray-400 -mt-2 mb-4">
              Item names, quantities, and prices are read-only.
            </p>
          </div>
          <div className="space-y-3">
            {order.orderItems.map((item) => {
              const img = coverImage(item);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 border border-gray-100"
                >
                  <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                    {img ? (
                      <Image
                        src={img}
                        alt={item.product.productName}
                        width={48}
                        height={48}
                        className="object-cover w-full h-full"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiShoppingBag className="w-4 h-4 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {item.product.productName}
                    </p>
                    {/* ── Store name: falls back to seller's store from useStore hook ── */}
                    <p className="text-xs text-gray-400 mt-0.5">
                      {resolveStoreName(item)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-800">
                      KES {item.totalPrice}
                    </p>
                    <p className="text-xs text-gray-400">
                      Qty: {item.quantity}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div className="flex gap-3 pt-1 pb-10">
          <button
            onClick={() => router.push("/seller/orders")}
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <FiX className="w-4 h-4" />
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !isDirty}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-primaryGreen text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <FiSave className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
