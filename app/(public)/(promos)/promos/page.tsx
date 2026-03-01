"use client";

import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { openLoginModal } from "@/lib/frontend/features/modals/loginModalSlice";
import {
  Tag,
  Search,
  RefreshCw,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Percent,
  DollarSign,
  Gift,
  Truck,
  Clock,
  TrendingUp,
  Store,
  AlertCircle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type PromoType =
  | "PERCENTAGE"
  | "FIXED_AMOUNT"
  | "BUY_X_GET_Y"
  | "FREE_SHIPPING";
type PromoStatus = "ACTIVE" | "INACTIVE" | "EXPIRED" | "SCHEDULED";

interface PromoStore {
  id: string;
  storeName: string;
}

interface PromoCounts {
  promoProducts: number;
  promoCategories: number;
  orders: number;
  userUsage: number;
}

interface Promo {
  id: string;
  promoCode: string;
  promoName: string;
  description: string | null;
  promoType: PromoType;
  discountValue: number;
  minimumPurchase: number;
  maxDiscountAmount: number | null;
  startDate: string;
  endDate: string;
  usageLimit: number | null;
  usageCount: number;
  perUserLimit: number;
  status: PromoStatus;
  storeId: string | null;
  createdAt: string;
  updatedAt: string;
  store: PromoStore | null;
  _count: PromoCounts;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Status Config ────────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All Promos" },
  { value: "ACTIVE", label: "Active" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "EXPIRED", label: "Expired" },
  { value: "INACTIVE", label: "Inactive" },
];

const STATUS_STYLES: Record<PromoStatus, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700 border-emerald-200",
  SCHEDULED: "bg-blue-100 text-blue-700 border-blue-200",
  EXPIRED: "bg-gray-100 text-gray-500 border-gray-200",
  INACTIVE: "bg-red-100 text-red-600 border-red-200",
};

const PROMO_TYPE_CONFIG: Record<
  PromoType,
  { label: string; icon: React.ReactNode; color: string }
> = {
  PERCENTAGE: {
    label: "Percentage Off",
    icon: <Percent className="h-4 w-4" />,
    color: "text-violet-600 bg-violet-50",
  },
  FIXED_AMOUNT: {
    label: "Fixed Amount",
    icon: <DollarSign className="h-4 w-4" />,
    color: "text-emerald-600 bg-emerald-50",
  },
  BUY_X_GET_Y: {
    label: "Buy X Get Y",
    icon: <Gift className="h-4 w-4" />,
    color: "text-amber-600 bg-amber-50",
  },
  FREE_SHIPPING: {
    label: "Free Shipping",
    icon: <Truck className="h-4 w-4" />,
    color: "text-sky-600 bg-sky-50",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDiscount(promo: Promo): string {
  switch (promo.promoType) {
    case "PERCENTAGE":
      return `${promo.discountValue}% OFF`;
    case "FIXED_AMOUNT":
      return `KES ${promo.discountValue.toLocaleString()} OFF`;
    case "FREE_SHIPPING":
      return "FREE SHIPPING";
    case "BUY_X_GET_Y":
      return "BUY X GET Y";
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function daysRemaining(endDate: string): number {
  return Math.ceil(
    (new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
}

function usagePercent(used: number, limit: number | null): number {
  if (!limit) return 0;
  return Math.min(100, Math.round((used / limit) * 100));
}

// ─── Promo Card ───────────────────────────────────────────────────────────────

function PromoCard({ promo }: { promo: Promo }) {
  const [copied, setCopied] = useState(false);
  const typeConfig = PROMO_TYPE_CONFIG[promo.promoType];
  const remaining = daysRemaining(promo.endDate);
  const usage = usagePercent(promo.usageCount, promo.usageLimit);
  const isExpired = promo.status === "EXPIRED" || remaining < 0;

  const copyCode = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(promo.promoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-card transition-all duration-200 hover:shadow-md ${isExpired ? "opacity-60" : "hover:-translate-y-0.5"
        }`}
    >
      {/* Top accent bar */}
      <div
        className={`h-1 w-full ${promo.status === "ACTIVE"
            ? "bg-gradient-to-r from-primary-green to-emerald-400"
            : promo.status === "SCHEDULED"
              ? "bg-gradient-to-r from-blue-400 to-blue-600"
              : "bg-border"
          }`}
      />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ${typeConfig.color}`}
              >
                {typeConfig.icon}
                {typeConfig.label}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[promo.status]}`}
              >
                {promo.status}
              </span>
            </div>
            <h3 className="mt-2 truncate text-base font-semibold text-foreground">
              {promo.promoName}
            </h3>
            {promo.description && (
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {promo.description}
              </p>
            )}
          </div>

          {/* Discount badge */}
          <div className="shrink-0 rounded-xl bg-primary-green/10 px-3 py-2 text-center">
            <p className="whitespace-nowrap text-sm font-bold text-primary-green">
              {formatDiscount(promo)}
            </p>
          </div>
        </div>

        {/* Promo code */}
        <div className="mt-4 flex items-center gap-2 rounded-xl border-2 border-dashed border-primary-green/30 bg-primary-green/5 px-4 py-2.5">
          <Tag className="h-4 w-4 shrink-0 text-primary-green" />
          <span className="flex-1 font-mono text-sm font-bold tracking-widest text-foreground">
            {promo.promoCode}
          </span>
          <button
            onClick={copyCode}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-green transition-colors hover:bg-primary-green/10"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Meta row */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {/* Min purchase */}
          {promo.minimumPurchase > 0 && (
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <p className="text-xs text-muted-foreground">Min. Purchase</p>
              <p className="text-sm font-semibold text-foreground">
                KES {promo.minimumPurchase.toLocaleString()}
              </p>
            </div>
          )}

          {/* Max discount */}
          {promo.maxDiscountAmount && (
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <p className="text-xs text-muted-foreground">Max Discount</p>
              <p className="text-sm font-semibold text-foreground">
                KES {promo.maxDiscountAmount.toLocaleString()}
              </p>
            </div>
          )}

          {/* Per user limit */}
          <div className="rounded-lg bg-muted/50 px-3 py-2">
            <p className="text-xs text-muted-foreground">Per User</p>
            <p className="text-sm font-semibold text-foreground">
              {promo.perUserLimit}x use
            </p>
          </div>

          {/* Validity */}
          <div className="rounded-lg bg-muted/50 px-3 py-2">
            <p className="text-xs text-muted-foreground">
              {isExpired ? "Expired" : "Ends"}
            </p>
            <p className="text-sm font-semibold text-foreground">
              {formatDate(promo.endDate)}
            </p>
          </div>
        </div>

        {/* Usage bar */}
        {promo.usageLimit && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {promo.usageCount} used
              </span>
              <span>{promo.usageLimit} total</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${usage > 80
                    ? "bg-red-400"
                    : usage > 50
                      ? "bg-amber-400"
                      : "bg-primary-green"
                  }`}
                style={{ width: `${usage}%` }}
              />
            </div>
            <p className="mt-1 text-right text-xs text-muted-foreground">
              {promo.usageLimit - promo.usageCount} remaining
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          {promo.store ? (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Store className="h-3.5 w-3.5" />
              <span>{promo.store.storeName}</span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">All stores</span>
          )}

          {promo.status === "ACTIVE" && remaining > 0 && (
            <div className="flex items-center gap-1 text-xs font-medium text-amber-600">
              <Clock className="h-3.5 w-3.5" />
              {remaining === 1 ? "Last day!" : `${remaining} days left`}
            </div>
          )}

          {promo.status === "SCHEDULED" && (
            <div className="flex items-center gap-1 text-xs font-medium text-blue-600">
              <Clock className="h-3.5 w-3.5" />
              Starts {formatDate(promo.startDate)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="h-1 w-full animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="flex gap-2">
          <div className="h-6 w-24 animate-pulse rounded-lg bg-muted" />
          <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-14 animate-pulse rounded-lg bg-muted" />
          <div className="h-14 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PromosPage() {
  const dispatch = useDispatch();
  const [promos, setPromos] = useState<Promo[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatus, debouncedSearch]);

  const fetchPromos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: "12",
      });
      if (selectedStatus !== "all") {
        params.set("status", selectedStatus);
        if (selectedStatus === "ACTIVE") params.set("active", "true");
      }
      if (debouncedSearch) params.set("search", debouncedSearch);

      const res = await fetch(`/api/promos?${params.toString()}`);

      if (res.status === 401) {
        dispatch(openLoginModal());
        return;
      }

      if (!res.ok) throw new Error("Failed to fetch promos");

      const json = await res.json();
      setPromos(json.data);
      setPagination(json.pagination);
    } catch {
      setError("Could not load promotions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedStatus, debouncedSearch, dispatch]);

  useEffect(() => {
    fetchPromos();
  }, [fetchPromos]);

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-green">
                <Tag className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Promotions
                </h1>
                {pagination && (
                  <p className="text-sm text-muted-foreground">
                    {pagination.total} promo
                    {pagination.total !== 1 ? "s" : ""} available
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={fetchPromos}
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>

          {/* ── Filters ──────────────────────────────────────────────── */}
          <div className="mt-4 flex flex-wrap gap-3">
            {/* Search */}
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search promos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-green/50"
              />
            </div>

            {/* Status tabs */}
            <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedStatus(opt.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${selectedStatus === opt.value
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : promos.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {promos.map((promo) => (
              <PromoCard key={promo.id} promo={promo} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Tag className="h-7 w-7 text-muted-foreground/50" />
            </div>
            <p className="mt-4 text-base font-medium text-foreground">
              No promotions found
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {selectedStatus !== "all" || debouncedSearch
                ? "Try adjusting your filters"
                : "Check back later for new deals"}
            </p>
            {(selectedStatus !== "all" || debouncedSearch) && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedStatus("all");
                }}
                className="mt-4 text-sm font-medium text-primary-green underline-offset-2 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {pagination.total}
              </span>{" "}
              promotions
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm text-muted-foreground">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                disabled={currentPage === pagination.totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
