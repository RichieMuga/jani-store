"use client";

import { useRouter } from "next/navigation";
import { FaTruck } from "react-icons/fa6";
import { FaMoneyBill } from "react-icons/fa";
import { FaRegUser } from "react-icons/fa";
import { GoPackage } from "react-icons/go";
import { MdDiscount } from "react-icons/md";
import { CalendarClock, ArrowRight, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

type OrderStatus = (typeof ORDER_STATUSES)[number];

const statusBadgeConfig: Record<
  OrderStatus,
  { variant: string; className: string; label: string }
> = {
  PENDING: {
    variant: "outline",
    className: "border-yellow-200 text-yellow-700 bg-yellow-50",
    label: "Pending",
  },
  PAID: {
    variant: "outline",
    className: "border-green-200 text-green-700 bg-green-50",
    label: "Paid",
  },
  PROCESSING: {
    variant: "outline",
    className: "border-blue-200 text-blue-700 bg-blue-50",
    label: "Processing",
  },
  SHIPPED: {
    variant: "outline",
    className: "border-purple-200 text-purple-700 bg-purple-50",
    label: "Shipped",
  },
  DELIVERED: {
    variant: "outline",
    className: "border-emerald-200 text-emerald-700 bg-emerald-50",
    label: "Delivered",
  },
  CANCELLED: { variant: "destructive", className: "", label: "Cancelled" },
};

type AdminOrderDetailsCardProps = {
  orderId: string;
  tag: string;
  status?: OrderStatus;
  delivery_mode: string;
  ETA: string;
  price: string;
  accountName: string;
  accountEmail: string;
  noOfItems: number;
  discount: boolean;
  note: string | null;
};

export default function AdminOrderDetailsCard({
  orderId,
  tag,
  status,
  delivery_mode,
  ETA,
  price,
  accountName,
  accountEmail,
  discount,
  noOfItems,
  note,
}: AdminOrderDetailsCardProps) {
  const router = useRouter();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
      {/* Card Header */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Order
          </span>
          <span className="text-sm font-semibold text-gray-800 font-mono">
            #{orderId.slice(0, 8).toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {status && statusBadgeConfig[status] && (
            <Badge
              variant={statusBadgeConfig[status].variant as any}
              className={statusBadgeConfig[status].className}
            >
              {statusBadgeConfig[status].label}
            </Badge>
          )}
          {tag && <Badge variant="secondary">{tag}</Badge>}
        </div>
      </div>

      {/* Card Body */}
      <div className="px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
        {/* Left Column — Delivery & Finance */}
        <div className="flex flex-col gap-3">
          {/* Delivery Mode */}
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-primaryGreen flex-shrink-0">
              <FaTruck size={15} />
            </span>
            <div>
              <p className="text-xs text-gray-400 leading-none mb-0.5">
                Delivery Mode
              </p>
              <p className="text-sm font-medium text-gray-700 capitalize">
                {delivery_mode}
              </p>
            </div>
          </div>

          {/* ETA */}
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-primaryGreen flex-shrink-0">
              <CalendarClock size={15} />
            </span>
            <div>
              <p className="text-xs text-gray-400 leading-none mb-0.5">
                Estimated Arrival
              </p>
              <p className="text-sm font-medium text-gray-700">{ETA}</p>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-primaryGreen flex-shrink-0">
              <FaMoneyBill size={15} />
            </span>
            <div>
              <p className="text-xs text-gray-400 leading-none mb-0.5">
                Total Price
              </p>
              <p className="text-sm font-semibold text-gray-800">KES {price}</p>
            </div>
          </div>
        </div>

        {/* Right Column — Customer & Order Meta */}
        <div className="flex flex-col gap-3">
          {/* Customer */}
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-primaryGreen flex-shrink-0">
              <FaRegUser size={14} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {accountName}
              </p>
              <p className="text-xs text-gray-400 truncate">{accountEmail}</p>
            </div>
          </div>

          {/* Items count */}
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-primaryGreen flex-shrink-0">
              <GoPackage size={15} />
            </span>
            <div>
              <p className="text-xs text-gray-400 leading-none mb-0.5">Items</p>
              <p className="text-sm font-medium text-gray-700">
                {noOfItems} {noOfItems === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          {/* Discount */}
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-primaryGreen flex-shrink-0">
              <MdDiscount size={15} />
            </span>
            <div>
              <p className="text-xs text-gray-400 leading-none mb-0.5">
                Discount
              </p>
              {discount ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                  Applied
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
                  None
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Note */}
      {note && (
        <div className="mx-5 mb-4 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-100">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-0.5">
            Note
          </p>
          <p className="text-sm text-amber-800">{note}</p>
        </div>
      )}

      {/* Card Footer */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-gray-50 border-t border-gray-200">
        <span className="text-xs text-gray-400">
          ID: <span className="font-mono text-gray-500">{orderId}</span>
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push(`/seller/orders/edit/${orderId}`)}
            className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
          >
            <Pencil size={13} />
            Edit
          </button>
          <button
            onClick={() => router.push(`/seller/orders/view/${orderId}`)}
            className="flex items-center gap-1.5 px-4 py-2 bg-primaryGreen text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            View
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
