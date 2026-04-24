"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/app/common/cards/adminPromoStatsCard";
import { PromoCard } from "@/app/common/cards/adminPromoDetailsCard";
import { CreatePromoModal } from "@/app/common/modals/adminCreatePromoModal";
import { EditPromoModal } from "@/app/common/modals/adminEditPromoModal";
import { DeletePromoModal } from "@/app/common/modals/adminDeletePromoModal";
import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import { Gift, TrendingUp, Loader2 } from "lucide-react";
import { useAppDispatch } from "@/lib/frontend/hooks/hook";
import { openCreateModal } from "@/lib/frontend/features/modals/promoModalSlice";

// ── Types ────────────────────────────────────────────────────────────────────

interface Store {
  id: string;
  storeName: string;
}

interface PromoCount {
  promoProducts: number;
  promoCategories: number;
  orders: number;
  userUsage: number;
}

export interface Promo {
  id: string;
  promoCode: string;
  promoName: string;
  description: string;
  promoType: "PERCENTAGE" | "FIXED_AMOUNT" | "BUY_X_GET_Y" | "FREE_SHIPPING";
  discountValue: number;
  minimumPurchase: number;
  maxDiscountAmount: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usageCount: number;
  perUserLimit: number;
  status: "ACTIVE" | "INACTIVE" | "EXPIRED" | "SCHEDULED";
  storeId: string;
  createdAt: string;
  updatedAt: string;
  store: Store;
  _count: PromoCount;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PromosResponse {
  data: Promo[];
  pagination: Pagination;
}

// ── Constants ────────────────────────────────────────────────────────────────

const ITEMS_PER_PAGE = 10;

// ── Hook ─────────────────────────────────────────────────────────────────────

function usePromos() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: ITEMS_PER_PAGE,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPromos = useCallback(async (page: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
      });

      const res = await fetch(`/api/promos/seller?${params}`);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? `Request failed (${res.status})`);
      }

      const json: PromosResponse = await res.json();
      setPromos(json.data);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load promos");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPromos(1);
  }, [fetchPromos]);

  const goToPage = (page: number) => fetchPromos(page);

  return {
    promos,
    pagination,
    isLoading,
    error,
    goToPage,
    refetch: () => fetchPromos(pagination.page),
  };
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function PromosPage() {
  const dispatch = useAppDispatch();
  const { promos, pagination, isLoading, error, goToPage } = usePromos();
  const [selectedPromos, setSelectedPromos] = useState<string[]>([]);

  // Derive active count from current page data; for a precise count the API
  // would need to expose it, but this gives a useful real-time signal.
  const activeCount = promos.filter((p) => p.status === "ACTIVE").length;

  const handleSelectPromo = (id: string) => {
    setSelectedPromos((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <StatCard
            icon={Gift}
            title="Total Promos"
            subtitle="All promotions"
            value={pagination.total}
          />
          <StatCard
            icon={TrendingUp}
            title="Active Promos"
            subtitle="Currently active"
            value={activeCount}
          />
        </div>

        {/* Add Promo */}
        <Button
          onClick={() => dispatch(openCreateModal())}
          className="w-full mb-8 bg-primaryGreen hover:bg-primaryGreen/90 text-white py-6 text-base font-medium"
        >
          Add promo
        </Button>

        {/* Promos List */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            All promotions
          </h2>

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center py-16 text-gray-400">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span className="text-sm">Loading promotions…</span>
            </div>
          )}

          {/* Error */}
          {!isLoading && error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Empty */}
          {!isLoading && !error && promos.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-300 py-16 text-center text-sm text-gray-400">
              No promotions found.
            </div>
          )}

          {/* Cards */}
          {!isLoading && !error && promos.length > 0 && (
            <div className="space-y-4">
              {promos.map((promo) => (
                <PromoCard
                  key={promo.id}
                  promo={promo}
                  isSelected={selectedPromos.includes(promo.id)}
                  onSelect={handleSelectPromo}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="mt-6">
            <PaginationAdmin
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={goToPage}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <CreatePromoModal />
      <EditPromoModal />
      <DeletePromoModal />
    </main>
  );
}
