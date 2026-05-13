"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  FiArrowLeft,
  FiSave,
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiClock,
  FiMapPin,
  FiUser,
  FiHash,
} from "react-icons/fi";

// ─── Types ────────────────────────────────────────────────────────────────────

type ShipmentStatus =
  | "PENDING"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "RETURNED"
  | "CANCELLED";

type ShipmentCarrier =
  | "DHL"
  | "FEDEX"
  | "UPS"
  | "ARAMEX"
  | "POSTA_KENYA"
  | "G4S"
  | "FARGO"
  | "SENDY"
  | "CUSTOM";

interface Shipment {
  id: string;
  shipmentId: string;
  orderId: string;
  status: ShipmentStatus;
  carrier: ShipmentCarrier;
  carrierName: string | null;
  trackingNumber: string | null;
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
  isPickup: boolean;
  order: {
    user: { name: string | null; email: string };
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  ShipmentStatus,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    icon: React.ReactNode;
  }
> = {
  PENDING: {
    label: "Pending",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: <FiClock size={13} />,
  },
  PICKED_UP: {
    label: "Picked Up",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    icon: <FiPackage size={13} />,
  },
  IN_TRANSIT: {
    label: "In Transit",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    icon: <FiTruck size={13} />,
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    color: "text-orange-700",
    bg: "bg-orange-50",
    border: "border-orange-200",
    icon: <FiTruck size={13} />,
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-green-700",
    bg: "bg-green-50",
    border: "border-green-200",
    icon: <FiCheckCircle size={13} />,
  },
  FAILED: {
    label: "Failed",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: <FiAlertCircle size={13} />,
  },
  RETURNED: {
    label: "Returned",
    color: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-200",
    icon: <FiAlertCircle size={13} />,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-gray-500",
    bg: "bg-gray-50",
    border: "border-gray-200",
    icon: <FiXCircle size={13} />,
  },
};

const CARRIERS: ShipmentCarrier[] = [
  "DHL",
  "FEDEX",
  "UPS",
  "ARAMEX",
  "POSTA_KENYA",
  "G4S",
  "FARGO",
  "SENDY",
  "CUSTOM",
];

const STATUSES: ShipmentStatus[] = [
  "PENDING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "RETURNED",
  "CANCELLED",
];

function toDatetimeLocal(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 16);
}

function toISOOrUndefined(val: string) {
  if (!val) return undefined;
  return new Date(val).toISOString();
}

// ─── Field components ─────────────────────────────────────────────────────────

function Label({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

function Input({
  value,
  onChange,
  type = "text",
  placeholder,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen/40 focus:border-primaryGreen disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    />
  );
}

function Select({
  value,
  onChange,
  options,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen/40 focus:border-primaryGreen disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primaryGreen/40 focus:border-primaryGreen resize-none transition-colors"
    />
  );
}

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
      <h2 className="flex items-center gap-2 text-xs font-bold text-foreground uppercase tracking-widest">
        <span className="text-primaryGreen">{icon}</span>
        {title}
      </h2>
      {children}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
  );
}

function Field({ children }: { children: React.ReactNode }) {
  return <div className="space-y-1.5">{children}</div>;
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ShipmentEditPage() {
  const router = useRouter();
  const params = useParams();
  const shipmentId = params?.shipmentId as string;

  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // ── Form state ──
  const [status, setStatus] = useState<ShipmentStatus>("PENDING");
  const [carrier, setCarrier] = useState<ShipmentCarrier>("CUSTOM");
  const [carrierName, setCarrierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [actualDelivery, setActualDelivery] = useState("");
  const [shippedAt, setShippedAt] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [signature, setSignature] = useState("");
  const [weight, setWeight] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [packageCount, setPackageCount] = useState("1");
  const [shippingCost, setShippingCost] = useState("");
  const [insuranceCost, setInsuranceCost] = useState("");
  const [notes, setNotes] = useState("");

  const isDelivered = status === "DELIVERED";

  // ── Fetch shipment ──
  const fetchShipment = useCallback(async () => {
    if (!shipmentId) return;
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`/api/shipments/seller/${shipmentId}`);
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const json = await res.json();
      const item: Shipment = Array.isArray(json.data)
        ? json.data[0]
        : json.data;
      setShipment(item);

      // Populate form
      setStatus(item.status);
      setCarrier(item.carrier);
      setCarrierName(item.carrierName ?? "");
      setTrackingNumber(item.trackingNumber ?? "");
      setEstimatedDelivery(toDatetimeLocal(item.estimatedDelivery));
      setActualDelivery(toDatetimeLocal(item.actualDelivery));
      setShippedAt(toDatetimeLocal(item.shippedAt));
      setDeliveryAddress(item.deliveryAddress ?? "");
      setDeliveryNotes(item.deliveryNotes ?? "");
      setReceivedBy(item.receivedBy ?? "");
      setSignature(item.signature ?? "");
      setWeight(item.weight ?? "");
      setDimensions(item.dimensions ?? "");
      setPackageCount(String(item.packageCount ?? 1));
      setShippingCost(item.shippingCost ?? "");
      setInsuranceCost(item.insuranceCost ?? "");
      setNotes(item.notes ?? "");
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Failed to load shipment",
      );
    } finally {
      setLoading(false);
    }
  }, [shipmentId]);

  useEffect(() => {
    fetchShipment();
  }, [fetchShipment]);

  // ── Submit ──
  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const body: Record<string, unknown> = {
        status,
        carrier,
        ...(carrierName && { carrierName }),
        ...(trackingNumber && { trackingNumber }),
        ...(estimatedDelivery && {
          estimatedDelivery: toISOOrUndefined(estimatedDelivery),
        }),
        ...(shippedAt && { shippedAt: toISOOrUndefined(shippedAt) }),
        ...(deliveryAddress && { deliveryAddress }),
        ...(deliveryNotes && { deliveryNotes }),
        ...(notes && { notes }),
        ...(weight && { weight: parseFloat(weight) }),
        ...(dimensions && { dimensions }),
        packageCount: parseInt(packageCount, 10) || 1,
        ...(shippingCost && { shippingCost: parseFloat(shippingCost) }),
        ...(insuranceCost && { insuranceCost: parseFloat(insuranceCost) }),
      };

      // Delivered-specific fields
      if (isDelivered) {
        if (actualDelivery)
          body.actualDelivery = toISOOrUndefined(actualDelivery);
        if (receivedBy) body.receivedBy = receivedBy;
        if (signature) body.signature = signature;
      }

      const res = await fetch(`/api/shipments/seller/${shipmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");

      setSaved(true);
      setTimeout(() => router.push("/seller/shipments"))
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save shipment",
      );
    } finally {
      setSaving(false);
    }
  };

  // ── Loading ──
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8 space-y-6">
          <div className="h-8 w-48 rounded-md bg-muted animate-pulse" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
          ))}
        </main>
      </div>
    );
  }

  // ── Fetch error ──
  if (fetchError) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8 space-y-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <FiArrowLeft size={16} /> Back
          </button>
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-6 py-8 text-center">
            <FiAlertCircle
              size={32}
              className="mx-auto text-destructive mb-3"
            />
            <p className="text-sm font-medium text-destructive">{fetchError}</p>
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

  const statusCfg = STATUS_CONFIG[status];

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 space-y-6 max-w-4xl">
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
                Edit Shipment
              </h1>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                {shipment.shipmentId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Current status badge */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusCfg.color} ${statusCfg.bg} ${statusCfg.border}`}
            >
              {statusCfg.icon}
              {statusCfg.label}
            </span>

            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-primaryGreen px-5 py-2 text-sm font-semibold text-white hover:bg-opacity-90 disabled:opacity-60 transition-all"
            >
              <FiSave size={15} className={saving ? "animate-pulse" : ""} />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>

        {/* ── Save feedback ── */}
        {saved && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            <FiCheckCircle size={16} />
            Shipment updated successfully.
          </div>
        )}
        {saveError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            <FiAlertCircle size={16} />
            {saveError}
          </div>
        )}

        {/* ── Customer info (read-only) ── */}
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-5 py-3">
          <FiUser size={14} className="text-muted-foreground shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {shipment.order.user.name ?? shipment.order.user.email}
            </p>
            <p className="text-xs text-muted-foreground">
              {shipment.order.user.email}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Order</p>
            <p className="text-xs font-mono text-foreground">
              {shipment.orderId.slice(0, 12)}…
            </p>
          </div>
        </div>

        {/* ── Status & Carrier ── */}
        <Section title="Status & Carrier" icon={<FiTruck size={14} />}>
          <Grid>
            <Field>
              <Label required>Status</Label>
              <Select
                value={status}
                onChange={(v) => setStatus(v as ShipmentStatus)}
                options={STATUSES.map((s) => ({
                  value: s,
                  label: STATUS_CONFIG[s].label,
                }))}
              />
            </Field>
            <Field>
              <Label required>Carrier</Label>
              <Select
                value={carrier}
                onChange={(v) => setCarrier(v as ShipmentCarrier)}
                options={CARRIERS.map((c) => ({
                  value: c,
                  label: c.replace("_", " "),
                }))}
              />
            </Field>
            {carrier === "CUSTOM" && (
              <Field>
                <Label>Carrier Name</Label>
                <Input
                  value={carrierName}
                  onChange={setCarrierName}
                  placeholder="e.g. Fargo Express"
                />
              </Field>
            )}
            <Field>
              <Label>Tracking Number</Label>
              <Input
                value={trackingNumber}
                onChange={setTrackingNumber}
                placeholder="e.g. DHL1234567890"
              />
            </Field>
          </Grid>
        </Section>

        {/* ── Delivery Details ── */}
        <Section title="Delivery Details" icon={<FiMapPin size={14} />}>
          <Grid>
            <Field>
              <Label>Shipped At</Label>
              <Input
                type="datetime-local"
                value={shippedAt}
                onChange={setShippedAt}
              />
            </Field>
            <Field>
              <Label>Estimated Delivery</Label>
              <Input
                type="datetime-local"
                value={estimatedDelivery}
                onChange={setEstimatedDelivery}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field>
                <Label>Delivery Address</Label>
                <Input
                  value={deliveryAddress}
                  onChange={setDeliveryAddress}
                  placeholder="Full delivery address"
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field>
                <Label>Delivery Notes</Label>
                <Textarea
                  value={deliveryNotes}
                  onChange={setDeliveryNotes}
                  placeholder="e.g. Gate code is 1234, leave at door"
                />
              </Field>
            </div>
          </Grid>
        </Section>

        {/* ── Mark as Delivered (conditional) ── */}
        {isDelivered && (
          <Section
            title="Delivery Confirmation"
            icon={<FiCheckCircle size={14} />}
          >
            <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs font-medium text-green-700 mb-2">
              <FiCheckCircle size={14} />
              Fill in the details below to confirm delivery.
            </div>
            <Grid>
              <Field>
                <Label>Actual Delivery Time</Label>
                <Input
                  type="datetime-local"
                  value={actualDelivery}
                  onChange={setActualDelivery}
                />
              </Field>
              <Field>
                <Label>Received By</Label>
                <Input
                  value={receivedBy}
                  onChange={setReceivedBy}
                  placeholder="Name of person who received"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field>
                  <Label>Signature (base64 or reference)</Label>
                  <Input
                    value={signature}
                    onChange={setSignature}
                    placeholder="data:image/png;base64,... or reference ID"
                  />
                </Field>
              </div>
            </Grid>
          </Section>
        )}

        {/* ── Package Info ── */}
        <Section title="Package Info" icon={<FiPackage size={14} />}>
          <Grid>
            <Field>
              <Label>Package Count</Label>
              <Input
                type="number"
                value={packageCount}
                onChange={setPackageCount}
                placeholder="1"
              />
            </Field>
            <Field>
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                value={weight}
                onChange={setWeight}
                placeholder="e.g. 2.5"
              />
            </Field>
            <Field>
              <Label>Dimensions</Label>
              <Input
                value={dimensions}
                onChange={setDimensions}
                placeholder="e.g. 30x20x15 cm"
              />
            </Field>
          </Grid>
        </Section>

        {/* ── Costs ── */}
        <Section title="Costs" icon={<FiHash size={14} />}>
          <Grid>
            <Field>
              <Label>Shipping Cost (KES)</Label>
              <Input
                type="number"
                value={shippingCost}
                onChange={setShippingCost}
                placeholder="0.00"
              />
            </Field>
            <Field>
              <Label>Insurance Cost (KES)</Label>
              <Input
                type="number"
                value={insuranceCost}
                onChange={setInsuranceCost}
                placeholder="0.00"
              />
            </Field>
          </Grid>
        </Section>

        {/* ── Notes ── */}
        <Section title="Internal Notes" icon={<FiHash size={14} />}>
          <Field>
            <Label>Notes</Label>
            <Textarea
              value={notes}
              onChange={setNotes}
              rows={4}
              placeholder="Any internal notes about this shipment…"
            />
          </Field>
        </Section>

        {/* ── Footer actions ── */}
        <div className="flex justify-end gap-3 pb-8">
          <button
            onClick={() => router.back()}
            className="rounded-lg border border-border px-5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-primaryGreen px-6 py-2 text-sm font-semibold text-white hover:bg-opacity-90 disabled:opacity-60 transition-all"
          >
            <FiSave size={15} className={saving ? "animate-pulse" : ""} />
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </main>
    </div>
  );
}
