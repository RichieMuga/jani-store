"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Shipment } from "@/app/(seller)/seller/shipments/page";
import { Card } from "@/components/ui/card";
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiBox,
  FiCalendar,
  FiMoreVertical,
  FiTruck,
  FiEdit2,
  FiEye,
} from "react-icons/fi";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PickupStation {
  id: string;
  stationName: string;
  stationCode: string;
  address: string;
  city: string;
  region: string;
  phoneNumber: string;
  operatingHours: string | null;
}

interface ShipmentListProps {
  shipments: Shipment[];
}

type ShipmentStatus =
  | "PENDING"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "RETURNED"
  | "CANCELLED";

// ─── Constants ────────────────────────────────────────────────────────────────

const statusColors: Record<
  ShipmentStatus,
  { bg: string; text: string; dot: string }
> = {
  PENDING: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    dot: "bg-orange-500",
  },
  PICKED_UP: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  IN_TRANSIT: { bg: "bg-sky-50", text: "text-sky-700", dot: "bg-sky-500" },
  OUT_FOR_DELIVERY: {
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    dot: "bg-indigo-500",
  },
  DELIVERED: { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" },
  FAILED: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  RETURNED: {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    dot: "bg-yellow-500",
  },
  CANCELLED: { bg: "bg-zinc-100", text: "text-zinc-600", dot: "bg-zinc-400" },
};

const STATUS_LABELS: Record<ShipmentStatus, string> = {
  PENDING: "Pending",
  PICKED_UP: "Picked Up",
  IN_TRANSIT: "In Transit",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  FAILED: "Failed",
  RETURNED: "Returned",
  CANCELLED: "Cancelled",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCost(cost: string | number | null | undefined): string {
  if (cost == null) return "—";
  const n = typeof cost === "string" ? parseFloat(cost) : cost;
  return isNaN(n) ? "—" : n.toLocaleString("en-KE");
}

function resolveCarrierLabel(shipment: Shipment): string {
  if (shipment.carrier === "CUSTOM")
    return shipment.carrierName ?? "Custom carrier";
  return shipment.carrier;
}

// ─── Dropdown menu ────────────────────────────────────────────────────────────

function ShipmentMenu({ shipmentId }: { shipmentId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const navigate = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    setOpen(false);
    router.push(path);
  };

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="rounded-md p-2 hover:bg-secondary transition-colors"
        aria-label="Shipment actions"
      >
        <FiMoreVertical size={20} className="text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 w-44 rounded-lg border border-border bg-background shadow-lg overflow-hidden">
          <button
            onClick={(e) => navigate(e, `/seller/shipments/${shipmentId}/view`)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-foreground hover:bg-muted transition-colors text-left"
          >
            <FiEye size={15} className="text-muted-foreground shrink-0" />
            View Details
          </button>
          <div className="h-px bg-border mx-2" />
          <button
            onClick={(e) => navigate(e, `/seller/shipments/${shipmentId}/edit`)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-foreground hover:bg-muted transition-colors text-left"
          >
            <FiEdit2 size={15} className="text-muted-foreground shrink-0" />
            Edit Shipment
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Single card ──────────────────────────────────────────────────────────────

function ShipmentCard({ shipment }: { shipment: Shipment }) {
  const router = useRouter();

  const pickupStationId =
    shipment.pickupStationId ?? shipment.order.pickupStationId ?? null;
  const isPickup = shipment.isPickup || !!pickupStationId;

  const [station, setStation] = useState<PickupStation | null>(null);
  const [stationLoading, setStationLoading] = useState(false);

  useEffect(() => {
    if (!pickupStationId) return;
    setStationLoading(true);
    fetch(`/api/pickup-stations/${pickupStationId}`)
      .then((r) => r.json())
      .then((json) => setStation(json.data ?? null))
      .catch(() => setStation(null))
      .finally(() => setStationLoading(false));
  }, [pickupStationId]);

  const locationLabel: string = (() => {
    if (isPickup) {
      if (stationLoading) return "Loading station…";
      if (station)
        return `${station.stationName} · ${station.address}, ${station.city}`;
      return "Pickup station";
    }
    if (shipment.deliveryAddress) return shipment.deliveryAddress;
    const addr = shipment.order.shippingAddress;
    if (addr)
      return [addr.houseNumber, addr.city, addr.region]
        .filter(Boolean)
        .join(", ");
    return "Address not set";
  })();

  const phone = isPickup
    ? (station?.phoneNumber ?? shipment.order.user.phone_number)
    : (shipment.order.shippingAddress?.phoneNumber ??
      shipment.order.user.phone_number);

  const customer = shipment.order.user;
  const statusKey = shipment.status as ShipmentStatus;
  const statusColor = statusColors[statusKey] ?? statusColors.PENDING;
  const statusLabel = STATUS_LABELS[statusKey] ?? shipment.status;
  const carrierLabel = resolveCarrierLabel(shipment);

  return (
    <Card
      className="cursor-pointer p-4 hover:bg-secondary/50 transition-colors"
      onClick={() => router.push(`/seller/shipments/${shipment.id}/view`)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          {/* Status icon */}
          <div className={`rounded-lg ${statusColor.bg} p-3 shrink-0`}>
            <FiBox className={statusColor.text} size={20} />
          </div>

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-foreground truncate">
                {shipment.trackingNumber ??
                  `#${shipment.shipmentId.slice(-8).toUpperCase()}`}
              </h3>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${statusColor.bg} ${statusColor.text}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${statusColor.dot}`}
                />
                {statusLabel}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${isPickup
                    ? "bg-violet-50 text-violet-700"
                    : "bg-sky-50 text-sky-700"
                  }`}
              >
                {isPickup ? <FiMapPin size={10} /> : <FiTruck size={10} />}
                {isPickup ? "Pickup" : "Home delivery"}
              </span>

              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {carrierLabel}
              </span>
            </div>

            {/* Detail grid */}
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-4">
              <div className="flex items-start gap-2 text-sm text-muted-foreground col-span-2 md:col-span-2">
                <FiMapPin size={15} className="mt-0.5 shrink-0" />
                <span
                  className={`truncate ${stationLoading ? "animate-pulse" : ""}`}
                >
                  {locationLabel}
                </span>
              </div>

              {phone && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FiPhone size={15} className="shrink-0" />
                  <span className="truncate">{phone}</span>
                </div>
              )}

              {customer?.email && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FiMail size={15} className="shrink-0" />
                  <span className="truncate">{customer.email}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FiBox size={15} className="shrink-0" />
                <span>
                  {shipment.packageCount}{" "}
                  {shipment.packageCount === 1 ? "package" : "packages"}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FiCalendar size={15} className="shrink-0" />
                <span>ETA: {formatDate(shipment.estimatedDelivery)}</span>
              </div>

              <div className="text-sm font-medium text-foreground">
                KES {formatCost(shipment.shippingCost)}
              </div>
            </div>

            {/* Footer */}
            <p className="mt-2 text-xs text-muted-foreground">
              {customer?.name ?? customer?.email ?? "Unknown customer"}
              {shipment.shippedAt
                ? ` · Shipped ${formatDate(shipment.shippedAt)}`
                : ` · Created ${formatDate(shipment.createdAt)}`}
            </p>
          </div>
        </div>

        {/* Dropdown menu — stops card click propagation internally */}
        <ShipmentMenu shipmentId={shipment.id} />
      </div>
    </Card>
  );
}

// ─── List ─────────────────────────────────────────────────────────────────────

export default function ShipmentList({ shipments }: ShipmentListProps) {
  if (shipments.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">
        Shipments ({shipments.length})
      </h2>
      {shipments.map((shipment) => (
        <ShipmentCard key={shipment.id} shipment={shipment} />
      ))}
    </div>
  );
}
