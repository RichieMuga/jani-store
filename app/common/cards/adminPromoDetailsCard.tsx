"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Edit2, Trash2 } from "lucide-react";
import { useAppDispatch } from "@/lib/frontend/hooks/hook";
import {
  openEditModal,
  openDeleteModal,
} from "@/lib/frontend/features/modals/promoModalSlice";
import type { Promo } from "@/app/(seller)/seller/promos-and-discounts/page";

// ── Display helpers ───────────────────────────────────────────────────────────

const PROMO_TYPE_LABELS: Record<Promo["promoType"], string> = {
  PERCENTAGE: "% Off",
  FIXED_AMOUNT: "Fixed Amount",
  BUY_X_GET_Y: "Buy X Get Y",
  FREE_SHIPPING: "Free Shipping",
};

const STATUS_STYLES: Record<Promo["status"], { badge: string; label: string }> =
{
  ACTIVE: {
    badge: "bg-[#C6F6D5] text-primaryGreen hover:bg-[#C6F6D5]",
    label: "Active",
  },
  INACTIVE: {
    badge: "bg-gray-100 text-gray-500 hover:bg-gray-100",
    label: "Inactive",
  },
  EXPIRED: {
    badge: "bg-red-100 text-red-500 hover:bg-red-100",
    label: "Expired",
  },
  SCHEDULED: {
    badge: "bg-blue-100 text-blue-500 hover:bg-blue-100",
    label: "Scheduled",
  },
};

function formatDiscount(promo: Promo): string {
  switch (promo.promoType) {
    case "PERCENTAGE":
      return `${promo.discountValue}%`;
    case "FIXED_AMOUNT":
      return `$${promo.discountValue.toFixed(2)}`;
    case "FREE_SHIPPING":
      return "Free shipping";
    case "BUY_X_GET_Y":
      return `${promo.discountValue} free`;
    default:
      return String(promo.discountValue);
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

// ── Component ─────────────────────────────────────────────────────────────────

interface PromoCardProps {
  promo: Promo;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

export function PromoCard({ promo, isSelected, onSelect }: PromoCardProps) {
  const dispatch = useAppDispatch();
  const { badge, label } = STATUS_STYLES[promo.status];

  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onSelect?.(promo.id)}
            className="mt-1"
          />

          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-gray-900">{promo.promoName}</h3>
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => onSelect?.(promo.id)}
              />
            </div>

            <div className="space-y-2 mb-4 text-sm">
              <p className="text-gray-600">
                <span className="font-medium">Code:</span>{" "}
                <span className="text-gray-500">{promo.promoCode}</span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Type:</span>{" "}
                <span className="text-gray-500">
                  {PROMO_TYPE_LABELS[promo.promoType]}
                </span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Discount amount:</span>{" "}
                <span className="text-gray-500">{formatDiscount(promo)}</span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Usage limit:</span>{" "}
                <span className="text-gray-500">
                  {promo.usageCount} / {promo.usageLimit}
                </span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Status:</span>{" "}
                <Badge className={`ml-2 ${badge}`}>{label}</Badge>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Start date:</span>{" "}
                <span className="text-gray-500">
                  {formatDate(promo.startDate)}
                </span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">End date:</span>{" "}
                <span className="text-gray-500">
                  {formatDate(promo.endDate)}
                </span>
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-primaryGreen text-primaryGreen hover:bg-[#C6F6D5] bg-transparent"
                onClick={() => dispatch(openEditModal(promo))}
              >
                <Edit2 className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-red text-red hover:bg-red/10 bg-transparent"
                onClick={() => dispatch(openDeleteModal(promo))}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
