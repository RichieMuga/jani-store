"use client";

import type React from "react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Loader2, ChevronDown } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/frontend/hooks/hook";
import { closeEditModal } from "@/lib/frontend/features/modals/promoModalSlice";
import type { Promo } from "@/app/(seller)/seller/promos-and-discounts/page";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Product {
  id: string;
  productName: string;
  category: { id: string; name: string };
}

interface FormData {
  promoName: string;
  promoCode: string;
  description: string;
  promoType: Promo["promoType"] | "";
  discountValue: string;
  minimumPurchase: string;
  maxDiscountAmount: string;
  usageLimit: string;
  perUserLimit: string;
  startDate: string;
  endDate: string;
  productIds: string[];
  categoryIds: string[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** ISO datetime → yyyy-MM-dd for <input type="date"> */
function toDateInput(iso: string): string {
  if (!iso) return "";
  return iso.split("T")[0];
}

function toIso(dateStr: string, endOfDay = false): string {
  if (!dateStr) return "";
  return endOfDay ? `${dateStr}T23:59:59Z` : `${dateStr}T00:00:00Z`;
}

function toggle<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
}

function promoToForm(promo: Promo): FormData {
  return {
    promoName: promo.promoName,
    promoCode: promo.promoCode,
    description: promo.description ?? "",
    promoType: promo.promoType,
    discountValue: String(promo.discountValue),
    minimumPurchase: promo.minimumPurchase ? String(promo.minimumPurchase) : "",
    maxDiscountAmount: promo.maxDiscountAmount
      ? String(promo.maxDiscountAmount)
      : "",
    usageLimit: promo.usageLimit ? String(promo.usageLimit) : "",
    perUserLimit: String(promo.perUserLimit ?? 1),
    startDate: toDateInput(promo.startDate),
    endDate: toDateInput(promo.endDate),
    // pre-selected IDs come from the promo's nested relations if present
    productIds:
      (promo as any).promoProducts?.map((pp: any) => pp.productId) ?? [],
    categoryIds:
      (promo as any).promoCategories?.map((pc: any) => pc.categoryId) ?? [],
  };
}

// ── Sub-components ────────────────────────────────────────────────────────────

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-500">{msg}</p>;
}

function MultiSelect({
  label,
  items,
  selected,
  onToggle,
  loading,
}: {
  label: string;
  items: { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selectedLabels = items
    .filter((i) => selected.includes(i.id))
    .map((i) => i.label);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring mt-1 min-h-10"
      >
        <span className="text-gray-500 truncate">
          {loading
            ? "Loading…"
            : selectedLabels.length > 0
              ? selectedLabels.join(", ")
              : `Select ${label}`}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-md border bg-white shadow-md">
          {items.length === 0 ? (
            <p className="px-3 py-2 text-sm text-gray-400">No {label} found</p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggle(item.id)}
                className={`flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 ${selected.includes(item.id)
                    ? "text-primaryGreen font-medium"
                    : "text-gray-700"
                  }`}
              >
                <span
                  className={`h-4 w-4 shrink-0 rounded border flex items-center justify-center ${selected.includes(item.id)
                      ? "bg-primaryGreen border-primaryGreen text-white"
                      : "border-gray-300"
                    }`}
                >
                  {selected.includes(item.id) && (
                    <svg
                      viewBox="0 0 10 8"
                      className="h-2.5 w-2.5"
                      fill="currentColor"
                    >
                      <path
                        d="M1 4l3 3 5-6"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                {item.label}
              </button>
            ))
          )}
        </div>
      )}

      {selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {selectedLabels.map((lbl, i) => (
            <Badge
              key={i}
              className="bg-[#C6F6D5] text-primaryGreen hover:bg-[#C6F6D5] cursor-pointer text-xs"
              onClick={() => onToggle(items.find((it) => it.label === lbl)!.id)}
            >
              {lbl} <X className="ml-1 h-3 w-3" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────

const EMPTY_FORM: FormData = {
  promoName: "",
  promoCode: "",
  description: "",
  promoType: "",
  discountValue: "",
  minimumPurchase: "",
  maxDiscountAmount: "",
  usageLimit: "",
  perUserLimit: "1",
  startDate: "",
  endDate: "",
  productIds: [],
  categoryIds: [],
};

export function EditPromoModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.promoModals.isEditOpen);
  const selectedPromo = useAppSelector(
    (state) => state.promoModals.selectedPromo,
  ) as Promo | null;

  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormData | "root", string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);

  // Prepopulate form when selectedPromo changes
  useEffect(() => {
    if (selectedPromo) {
      setForm(promoToForm(selectedPromo));
      setErrors({});
    }
  }, [selectedPromo]);

  // Fetch products when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setProductsLoading(true);
    fetch("/api/products/seller?page=1&limit=50")
      .then((r) => r.json())
      .then((json) => setProducts(json.data ?? []))
      .catch(() => { })
      .finally(() => setProductsLoading(false));
  }, [isOpen]);

  const categoryOptions = Array.from(
    new Map(products.map((p) => [p.category.id, p.category.name])).entries(),
  ).map(([id, label]) => ({ id, label }));

  const productOptions = products.map((p) => ({
    id: p.id,
    label: p.productName,
  }));

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleClose = () => {
    dispatch(closeEditModal());
    setErrors({});
  };

  const set = (field: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.promoName.trim()) e.promoName = "Promo name is required";
    if (!form.promoCode.trim()) e.promoCode = "Promo code is required";
    if (form.promoCode.trim().length < 3)
      e.promoCode = "Promo code must be at least 3 characters";
    if (!form.promoType) e.promoType = "Type is required";
    if (form.promoType !== "FREE_SHIPPING") {
      if (!form.discountValue || Number(form.discountValue) <= 0)
        e.discountValue = "Discount must be a positive number";
    }
    if (!form.startDate) e.startDate = "Start date is required";
    if (!form.endDate) e.endDate = "End date is required";
    if (form.startDate && form.endDate && form.endDate <= form.startDate)
      e.endDate = "End date must be after start date";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!selectedPromo || !validate()) return;
    setIsSubmitting(true);
    setErrors({});

    const payload: Record<string, unknown> = {
      promoName: form.promoName.trim(),
      promoCode: form.promoCode.trim().toUpperCase(),
      description: form.description.trim() || null,
      promoType: form.promoType,
      discountValue: Number(form.discountValue),
      minimumPurchase: form.minimumPurchase ? Number(form.minimumPurchase) : 0,
      maxDiscountAmount: form.maxDiscountAmount
        ? Number(form.maxDiscountAmount)
        : null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      perUserLimit: form.perUserLimit ? Number(form.perUserLimit) : 1,
      startDate: toIso(form.startDate),
      endDate: toIso(form.endDate, true),
      productIds: form.productIds,
      categoryIds: form.categoryIds,
    };

    try {
      const res = await fetch(`/api/promos/${selectedPromo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        if (json.details) {
          const apiErrors: typeof errors = {};
          for (const detail of json.details) {
            apiErrors[detail.field as keyof FormData] = detail.message;
          }
          setErrors(apiErrors);
        } else {
          setErrors({ root: json.error ?? "Failed to update promo" });
        }
        return;
      }

      handleClose();
      window.location.reload();
    } catch {
      setErrors({ root: "Something went wrong. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const showMaxDiscount = form.promoType === "PERCENTAGE";
  const showDiscount = form.promoType !== "FREE_SHIPPING";

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader className="relative">
          <DialogTitle className="text-center text-xl font-semibold">
            Edit Promo
          </DialogTitle>
          <button
            onClick={handleClose}
            className="absolute right-0 top-0 text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </DialogHeader>

        <p className="text-center text-sm text-gray-500 mb-6">
          Update the details of your promotional code.
        </p>

        {errors.root && (
          <div className="rounded-md bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-600 mb-4">
            {errors.root}
          </div>
        )}

        <div className="space-y-4">
          {/* Promo Name */}
          <div>
            <Label htmlFor="edit-promoName" className="text-sm font-medium">
              Promo name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-promoName"
              value={form.promoName}
              onChange={(e) => set("promoName", e.target.value)}
              className="mt-1"
            />
            <FieldError msg={errors.promoName} />
          </div>

          {/* Promo Code */}
          <div>
            <Label htmlFor="edit-promoCode" className="text-sm font-medium">
              Code <span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-promoCode"
              value={form.promoCode}
              onChange={(e) => set("promoCode", e.target.value.toUpperCase())}
              className="mt-1 font-mono tracking-wider"
            />
            <FieldError msg={errors.promoCode} />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="edit-description" className="text-sm font-medium">
              Description
            </Label>
            <Textarea
              id="edit-description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className="mt-1 resize-none"
              rows={2}
            />
          </div>

          {/* Type */}
          <div>
            <Label className="text-sm font-medium">
              Type <span className="text-red-500">*</span>
            </Label>
            <Select
              value={form.promoType}
              onValueChange={(v) => set("promoType", v)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PERCENTAGE">Percentage (% off)</SelectItem>
                <SelectItem value="FIXED_AMOUNT">
                  Fixed Amount ($ off)
                </SelectItem>
                <SelectItem value="BUY_X_GET_Y">Buy X Get Y</SelectItem>
                <SelectItem value="FREE_SHIPPING">Free Shipping</SelectItem>
              </SelectContent>
            </Select>
            <FieldError msg={errors.promoType} />
          </div>

          {/* Discount Value */}
          {showDiscount && (
            <div>
              <Label
                htmlFor="edit-discountValue"
                className="text-sm font-medium"
              >
                Discount value <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-discountValue"
                type="number"
                min={0}
                value={form.discountValue}
                onChange={(e) => set("discountValue", e.target.value)}
                className="mt-1"
              />
              <FieldError msg={errors.discountValue} />
            </div>
          )}

          {/* Max Discount Cap */}
          {showMaxDiscount && (
            <div>
              <Label
                htmlFor="edit-maxDiscountAmount"
                className="text-sm font-medium"
              >
                Max discount cap
              </Label>
              <Input
                id="edit-maxDiscountAmount"
                type="number"
                min={0}
                value={form.maxDiscountAmount}
                onChange={(e) => set("maxDiscountAmount", e.target.value)}
                className="mt-1"
              />
            </div>
          )}

          {/* Minimum Purchase */}
          <div>
            <Label
              htmlFor="edit-minimumPurchase"
              className="text-sm font-medium"
            >
              Minimum purchase
            </Label>
            <Input
              id="edit-minimumPurchase"
              type="number"
              min={0}
              value={form.minimumPurchase}
              onChange={(e) => set("minimumPurchase", e.target.value)}
              placeholder="Leave blank for none"
              className="mt-1"
            />
          </div>

          {/* Usage Limit */}
          <div>
            <Label htmlFor="edit-usageLimit" className="text-sm font-medium">
              Total usage limit
            </Label>
            <Input
              id="edit-usageLimit"
              type="number"
              min={1}
              value={form.usageLimit}
              onChange={(e) => set("usageLimit", e.target.value)}
              placeholder="Leave blank for unlimited"
              className="mt-1"
            />
          </div>

          {/* Per-user Limit */}
          <div>
            <Label htmlFor="edit-perUserLimit" className="text-sm font-medium">
              Uses per customer
            </Label>
            <Input
              id="edit-perUserLimit"
              type="number"
              min={1}
              value={form.perUserLimit}
              onChange={(e) => set("perUserLimit", e.target.value)}
              className="mt-1"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="edit-startDate" className="text-sm font-medium">
                Start date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-startDate"
                type="date"
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
                className="mt-1"
              />
              <FieldError msg={errors.startDate} />
            </div>
            <div>
              <Label htmlFor="edit-endDate" className="text-sm font-medium">
                End date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-endDate"
                type="date"
                value={form.endDate}
                onChange={(e) => set("endDate", e.target.value)}
                className="mt-1"
              />
              <FieldError msg={errors.endDate} />
            </div>
          </div>

          {/* Products */}
          <div>
            <Label className="text-sm font-medium">Apply to products</Label>
            <MultiSelect
              label="products"
              items={productOptions}
              selected={form.productIds}
              onToggle={(id) =>
                setForm((p) => ({ ...p, productIds: toggle(p.productIds, id) }))
              }
              loading={productsLoading}
            />
          </div>

          {/* Categories */}
          <div>
            <Label className="text-sm font-medium">Apply to categories</Label>
            <MultiSelect
              label="categories"
              items={categoryOptions}
              selected={form.categoryIds}
              onToggle={(id) =>
                setForm((p) => ({
                  ...p,
                  categoryIds: toggle(p.categoryIds, id),
                }))
              }
              loading={productsLoading}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 bg-primaryGreen hover:bg-primaryGreen/90 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating…
                </>
              ) : (
                "Update Promo"
              )}
            </Button>
            <Button
              onClick={handleClose}
              variant="outline"
              className="flex-1 bg-transparent"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
