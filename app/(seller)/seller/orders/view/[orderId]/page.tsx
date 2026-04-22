"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  FiArrowLeft,
  FiTruck,
  FiUser,
  FiShoppingBag,
  FiTag,
  FiMapPin,
  FiCreditCard,
  FiCalendar,
  FiPackage,
  FiAlertCircle,
} from "react-icons/fi";
import { Loader2 } from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  product: {
    productName: string;
    SKU: string | null;
    price: string;
    images: { imageUrl: string; isCover?: boolean }[];
    store: { storeName: string };
  };
}

interface Payment {
  id: string;
  amount: string;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentGateway: string;
  gatewayReference: string | null;
  completedAt: string | null;
  paymentDate: string;
}

interface Order {
  id: string;
  orderStatus: string;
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
    lastName: string;
  };
  orderItems: OrderItem[];
  shippingAddress: {
    city?: string;
    region?: string;
    addressLine?: string;
  } | null;
  pickupStationId: string | null;
  shipment: {
    deliveryMode?: string;
    trackingNumber?: string;
    ETA?: string;
  } | null;
  payments: Payment[];
  promo: { code: string; discountValue: string } | null;
  note?: string | null;
}

// ── Helpers ────────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  paid: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  processing: "bg-blue-50 text-blue-700 border border-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  delivered: "bg-green-50 text-green-700 border border-green-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
  refunded: "bg-gray-50 text-gray-700 border border-gray-200",
};

function statusStyle(status: string) {
  return STATUS_STYLES[status.toLowerCase()] ?? "bg-gray-100 text-gray-600";
}

function fmt(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ── Sub-components ─────────────────────────────────────────────────────────

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-800">{value}</span>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-gray-100 bg-gray-50/60">
        <div className="w-7 h-7 rounded-lg bg-primaryGreen/10 flex items-center justify-center">
          <Icon className="w-4 h-4 text-primaryGreen" />
        </div>
        <h2 className="text-sm font-semibold text-gray-800 tracking-wide uppercase">
          {title}
        </h2>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function OrderDetails() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.orderId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        if (!res.ok) throw new Error("Failed to fetch order");
        const json = await res.json();
        setOrder(json.data);
      } catch (err) {
        console.error(err);
        setError("Could not load order details. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  // ── Loading ──
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3 text-gray-400">
        <Loader2 className="h-8 w-8 animate-spin text-primaryGreen" />
        <p className="text-sm">Loading order…</p>
      </div>
    );
  }

  // ── Error ──
  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 text-center px-6">
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center">
          <FiAlertCircle className="w-6 h-6 text-red-400" />
        </div>
        <p className="text-sm font-medium text-red-500">
          {error ?? "Order not found"}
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

  const totalItems = order.orderItems.reduce((s, i) => s + i.quantity, 0);
  const shortId = order.id.slice(-8).toUpperCase();
  const payment = order.payments[0];
  const coverImage = (item: OrderItem) =>
    item.product.images.find((img) => img.isCover)?.imageUrl ??
    item.product.images[0]?.imageUrl ??
    null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Header ── */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 py-3">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <FiArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <div className="text-center">
            <h1 className="text-base font-bold text-gray-900">Order Details</h1>
            <p className="text-xs text-gray-400">#{shortId}</p>
          </div>
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full ${statusStyle(order.orderStatus)}`}
          >
            {order.orderStatus}
          </span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Order Summary */}
        <Section icon={FiShoppingBag} title="Order Summary">
          <Row label="Order ID" value={`#${shortId}`} />
          <Row
            label="Date"
            value={`${fmt(order.orderDate)} · ${fmtTime(order.orderDate)}`}
          />
          <Row
            label="Items"
            value={`${totalItems} item${totalItems !== 1 ? "s" : ""}`}
          />
          {order.shipment?.deliveryMode && (
            <Row label="Delivery Mode" value={order.shipment.deliveryMode} />
          )}
          {order.shipment?.ETA && (
            <Row label="ETA" value={fmt(order.shipment.ETA)} />
          )}
          {order.shipment?.trackingNumber && (
            <Row label="Tracking No." value={order.shipment.trackingNumber} />
          )}
          {!order.shipment && order.pickupStationId && (
            <Row label="Fulfillment" value="Pickup Station" />
          )}
        </Section>

        {/* Customer Info */}
        <Section icon={FiUser} title="Customer Info">
          <div className="flex items-center gap-3 pb-3 mb-1 border-b border-gray-50">
            <div className="w-10 h-10 rounded-full bg-primaryGreen/10 flex items-center justify-center shrink-0">
              <span className="text-primaryGreen font-bold text-sm">
                {order.user.firstName?.[0]?.toUpperCase() ?? "?"}
              </span>
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">
                {order.user.name}
              </p>
              <p className="text-xs text-gray-400">{order.user.email}</p>
            </div>
          </div>
          <Row
            label="Discount"
            value={
              order.promo ? (
                <span className="text-emerald-600">
                  {order.promo.code} (−{order.promo.discountValue})
                </span>
              ) : (
                <span className="text-gray-400 text-xs">None applied</span>
              )
            }
          />
        </Section>

        {/* Order Items */}
        <Section icon={FiPackage} title="Order Items">
          <div className="space-y-3">
            {order.orderItems.map((item) => {
              const img = coverImage(item);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-gray-50/70 border border-gray-100"
                >
                  {/* Thumbnail */}
                  <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                    {img ? (
                      <Image
                        src={img}
                        alt={item.product.productName}
                        width={56}
                        height={56}
                        className="object-cover w-full h-full"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiShoppingBag className="w-5 h-5 text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-800 truncate">
                      {item.product.productName}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.product.store.storeName}
                    </p>
                    {item.product.SKU && (
                      <p className="text-xs text-gray-400">
                        SKU: {item.product.SKU}
                      </p>
                    )}
                  </div>

                  {/* Price & qty */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-800">
                      KES {item.totalPrice}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Qty: {item.quantity} × {item.unitPrice}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Price breakdown */}
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>KES {order.subtotal}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Shipping</span>
              <span>KES {order.shippingCost}</span>
            </div>
            {parseFloat(order.tax) > 0 && (
              <div className="flex justify-between text-sm text-gray-500">
                <span>Tax</span>
                <span>KES {order.tax}</span>
              </div>
            )}
            {parseFloat(order.discountAmount) > 0 && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span>Discount</span>
                <span>−KES {order.discountAmount}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-100">
              <span>Total</span>
              <span>KES {order.totalPrice}</span>
            </div>
          </div>
        </Section>

        {/* Payment Info */}
        {payment && (
          <Section icon={FiCreditCard} title="Payment">
            <Row
              label="Status"
              value={
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${payment.paymentStatus === "COMPLETED"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-yellow-50 text-yellow-700"
                    }`}
                >
                  {payment.paymentStatus}
                </span>
              }
            />
            <Row label="Method" value={payment.paymentMethod} />
            <Row label="Gateway" value={payment.paymentGateway} />
            <Row
              label="Amount"
              value={`${payment.currency} ${payment.amount}`}
            />
            {payment.gatewayReference && (
              <Row
                label="Reference"
                value={
                  <span className="font-mono text-xs text-gray-600 break-all">
                    {payment.gatewayReference}
                  </span>
                }
              />
            )}
            {payment.completedAt && (
              <Row
                label="Completed"
                value={`${fmt(payment.completedAt)} · ${fmtTime(payment.completedAt)}`}
              />
            )}
          </Section>
        )}

        {/* Delivery Info */}
        {(order.shippingAddress || order.note) && (
          <Section icon={FiMapPin} title="Delivery Info">
            {order.shippingAddress && (
              <Row
                label="Address"
                value={[
                  order.shippingAddress.addressLine,
                  order.shippingAddress.city,
                  order.shippingAddress.region,
                ]
                  .filter(Boolean)
                  .join(", ")}
              />
            )}
            {order.note && (
              <div className="pt-2">
                <p className="text-xs text-gray-400 mb-1">Delivery note</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
                  {order.note}
                </p>
              </div>
            )}
          </Section>
        )}

        {/* Shipment */}
        {order.shipment && (
          <Section icon={FiTruck} title="Shipment">
            {order.shipment.deliveryMode && (
              <Row label="Mode" value={order.shipment.deliveryMode} />
            )}
            {order.shipment.trackingNumber && (
              <Row label="Tracking #" value={order.shipment.trackingNumber} />
            )}
            {order.shipment.ETA && (
              <Row label="ETA" value={fmt(order.shipment.ETA)} />
            )}
          </Section>
        )}

        {/* Dates */}
        <Section icon={FiCalendar} title="Timeline">
          <Row
            label="Order Placed"
            value={`${fmt(order.orderDate)} · ${fmtTime(order.orderDate)}`}
          />
          {payment?.completedAt && (
            <Row
              label="Payment Confirmed"
              value={`${fmt(payment.completedAt)} · ${fmtTime(payment.completedAt)}`}
            />
          )}
        </Section>

        {/* Actions */}
        <div className="flex gap-3 pt-2 pb-8">
          <button
            onClick={() => router.back()}
            className="flex-1 py-3.5 border border-primaryGreen text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            Back to Orders
          </button>
          {order.shipment?.trackingNumber && (
            <button className="flex-1 py-3.5 bg-primaryGreen text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors">
              Track Order
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
