"use client";

import { useEffect, useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { Plus, Palette, Loader2, AlertCircle } from "lucide-react";
import ColorCard from "@/app/common/cards/colorAdminCard";
import ColorModal from "@/app/common/modals/colorModal";
import { openAddModal } from "@/lib/frontend/features/modals/colorModalSlice";
import { type Color } from "@/lib/frontend/features/modals/colorModalSlice";
import PaginationAdmin from "@/app/common/pagination/paginationAdmin";

interface ApiColor {
  id: string;
  colorName: string;
  colorHex: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    products: number;
    productColorMapping: number;
  };
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ITEMS_PER_PAGE = 10;

function mapApiColorToColor(apiColor: ApiColor): Color {
  return {
    id: apiColor.id,
    name: apiColor.colorName,
    hexCode: apiColor.colorHex,
    description: "",
    status: "Active",
  };
}

export default function AdminColorsPage() {
  const dispatch = useDispatch();

  const [colors, setColors] = useState<Color[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: ITEMS_PER_PAGE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchColors = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
      });

      const res = await fetch(`/api/colors?${params.toString()}`);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          body?.error ?? `Request failed with status ${res.status}`,
        );
      }

      const json: { data: ApiColor[]; pagination: PaginationMeta } =
        await res.json();

      setColors(json.data.map(mapApiColorToColor));
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch colors");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchColors(1);
  }, [fetchColors]);

  const handleSuccess = useCallback(
    (action: "add" | "edit" | "delete") => {
      const targetPage = action === "edit" ? pagination.page : 1;
      fetchColors(targetPage);
    },
    [fetchColors, pagination.page],
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 max-w-6xl mx-auto">
        {/* Stats Card */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-1">
                Total Colors
              </h2>
              <p className="text-3xl font-bold">
                {loading ? "—" : pagination.total}
              </p>
            </div>
            <div className="bg-teal-100 p-3 rounded-lg">
              <Palette className="h-8 w-8 text-teal-600" />
            </div>
          </div>
        </div>

        {/* Add New Color Button */}
        <button
          onClick={() => dispatch(openAddModal())}
          className="w-full bg-teal-600 text-white py-3 px-4 rounded-lg hover:bg-teal-700 transition-colors mb-6 flex items-center justify-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Add new Color
        </button>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span className="text-sm">Loading colors…</span>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
            <button
              onClick={() => fetchColors(pagination.page)}
              className="ml-auto text-sm font-medium underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Colors List */}
        {!loading && !error && (
          <>
            {colors.length === 0 ? (
              <p className="text-center text-gray-400 py-12 text-sm">
                No colors found.
              </p>
            ) : (
              <div className="space-y-4 mb-6">
                {colors.map((color) => (
                  <ColorCard key={color.id} color={color} />
                ))}
              </div>
            )}

            <PaginationAdmin
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(page) => fetchColors(page)}
            />
          </>
        )}
      </div>

      <ColorModal onSuccess={handleSuccess} />
    </div>
  );
}
