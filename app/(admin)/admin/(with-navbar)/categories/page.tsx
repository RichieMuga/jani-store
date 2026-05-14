"use client";

import { cn } from "@/lib/utils";
import { useState, useEffect, useCallback, useMemo } from "react";
import CategoryCard from "@/app/common/cards/categoryAdminCard";
import CategoryModals from "@/app/common/modals/categoryModal";
import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import ReusableSearchFilterComponent from "@/app/common/search/reusableSearchFilter";
import { useAdminSearch } from "@/hooks/use-search-hook";
import { FaTag, FaPlus, FaSpinner } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { openAddModal } from "@/lib/frontend/features/modals/categoryModalSlice";
import { toast } from "@/hooks/use-toast";
import {
  FlatCategory,
  ApiTreeCategory,
} from "@/app/types/category-admin-types";
import {
  flattenTree,
  buildSelectOptions,
} from "@/app/utils/adminCategoryFunctions";

const PAGE_SIZE = 12;

// ---------------------------------------------------------------------------
// Map a raw /api/categories item to FlatCategory
// ---------------------------------------------------------------------------
function mapCategoryResult(item: unknown): FlatCategory {
  const cat = item as {
    id: string;
    name: string;
    description?: string;
    slug: string;
    parentCategoryId: string | null;
    _count?: { products?: number };
  };
  return {
    id: cat.id,
    name: cat.name,
    description: cat.description ?? "",
    slug: cat.slug,
    parentCategoryId: cat.parentCategoryId,
    itemCount: cat._count?.products ?? 0,
    depth: 0,
    breadcrumb: [],
    ancestors: [],
    childCount: 0,
    status: "Active",
  };
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function HomePage() {
  const dispatch = useDispatch();

  // ── Tree (default, non-search view) ────────────────────────────────────────
  const [tree, setTree] = useState<ApiTreeCategory[]>([]);
  const [isLoadingTree, setIsLoadingTree] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchTree = useCallback(async () => {
    setIsLoadingTree(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/categories/tree?includeProductCounts=true");
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(
          (json as { message?: string })?.message ??
          `Request failed (${res.status})`,
        );
      }
      const json = (await res.json()) as { data: ApiTreeCategory[] };
      setTree(json.data ?? []);
      setCurrentPage(1);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load categories.";
      setFetchError(message);
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setIsLoadingTree(false);
    }
  }, []);

  useEffect(() => {
    fetchTree();
  }, [fetchTree]);

  // ── Search ──────────────────────────────────────────────────────────────────
  const search = useAdminSearch<FlatCategory>({
    endpoint: "/api/categories",
    mapResult: mapCategoryResult,
    extraParams: { includeChildren: "false" },
    pageSize: PAGE_SIZE,
  });

  // ── Derived tree data ───────────────────────────────────────────────────────
  const flatList = useMemo<FlatCategory[]>(() => flattenTree(tree), [tree]);
  const parentOptions = useMemo(() => buildSelectOptions(tree), [tree]);

  const totalTreePages = Math.max(1, Math.ceil(flatList.length / PAGE_SIZE));
  const pageSlice = flatList.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const totalCategories = flatList.length;
  const totalItems = flatList
    .filter((c) => c.depth === 0)
    .reduce((sum, c) => sum + c.itemCount, 0);

  // ── Unified view state ──────────────────────────────────────────────────────
  const { isSearchMode } = search;
  const isLoading = isSearchMode ? search.isSearching : isLoadingTree;
  const activeError = isSearchMode ? search.error : fetchError;
  const activeList = isSearchMode ? search.results : pageSlice;
  const activeTotalPages = isSearchMode ? search.totalPages : totalTreePages;
  const activePage = isSearchMode ? search.page : currentPage;
  const handlePageChange = isSearchMode ? search.setPage : setCurrentPage;

  // ── Render ──────────────────────────────────────────────────────────────────
  const baseButtonClasses =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 p-4 md:p-6">
        {/* Summary card */}
        <div className="bg-white p-4 rounded-lg shadow-sm border mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">
              Total Categories
            </h2>
            <p className="text-2xl font-bold">
              {isLoadingTree ? (
                <span className="text-gray-400 text-lg">…</span>
              ) : isSearchMode ? (
                search.total
              ) : (
                totalCategories
              )}
            </p>
            <p className="text-sm text-gray-500">
              {isLoadingTree
                ? "Loading…"
                : isSearchMode
                  ? `${search.total} result${search.total !== 1 ? "s" : ""} for "${search.query}"`
                  : `${totalItems} total items`}
            </p>
          </div>
          <div className="bg-teal-100 p-3 rounded-full">
            <FaTag className="h-6 w-6 text-teal-700" />
          </div>
        </div>

        {/* Add button */}
        <div className="mb-4">
          <button
            className={cn(
              baseButtonClasses,
              "w-full py-3 bg-teal-700 text-white hover:bg-teal-800",
            )}
            onClick={() => dispatch(openAddModal())}
          >
            <FaPlus className="w-4 h-4 mr-2" /> Add new Category
          </button>
        </div>

        {/* Search bar */}
        <div className="mb-6">
          <ReusableSearchFilterComponent
            placeholder="Search categories by name or description…"
            value={search.query}
            onChange={search.setQuery}
            onSubmit={search.setQuery}
            showFilter={false}
          />
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <FaSpinner className="h-6 w-6 animate-spin mr-2" />
            <span className="text-sm">
              {isSearchMode ? "Searching…" : "Loading categories…"}
            </span>
          </div>
        )}

        {/* Error */}
        {!isLoading && activeError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600 text-sm font-medium">{activeError}</p>
            <button
              className="mt-3 text-sm text-teal-700 underline hover:text-teal-900"
              onClick={isSearchMode ? search.retry : fetchTree}
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !activeError && activeList.length === 0 && (
          <div className="bg-white border border-dashed border-gray-300 rounded-lg p-12 text-center">
            <FaTag className="h-8 w-8 text-gray-300 mx-auto mb-3" />
            {isSearchMode ? (
              <p className="text-gray-500 text-sm">
                No categories found for &ldquo;{search.query}&rdquo;.
              </p>
            ) : (
              <>
                <p className="text-gray-500 text-sm">No categories yet.</p>
                <button
                  className="mt-3 text-sm text-teal-700 underline hover:text-teal-900"
                  onClick={() => dispatch(openAddModal())}
                >
                  Add your first category
                </button>
              </>
            )}
          </div>
        )}

        {/* Category list */}
        {!isLoading && !activeError && activeList.length > 0 && (
          <div className="space-y-2 mb-6">
            {activeList.map((category) => (
              <div
                key={category.id}
                style={
                  isSearchMode
                    ? undefined
                    : { paddingLeft: `${category.depth * 1.5}rem` }
                }
              >
                {!isSearchMode && category.breadcrumb.length > 0 && (
                  <div className="flex items-center gap-1 mb-1 ml-1 flex-wrap">
                    {category.breadcrumb.map((crumb, i) => (
                      <span key={i} className="flex items-center gap-1">
                        {i > 0 && (
                          <span className="text-gray-300 text-xs">/</span>
                        )}
                        <span className="text-xs text-gray-400 font-medium">
                          {crumb}
                        </span>
                      </span>
                    ))}
                    <span className="text-gray-300 text-xs">/</span>
                  </div>
                )}
                <CategoryCard category={category} />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Pagination */}
      {activeTotalPages > 1 && (
        <PaginationAdmin
          currentPage={activePage}
          totalPages={activeTotalPages}
          onPageChange={handlePageChange}
        />
      )}

      {/* Modals */}
      <CategoryModals
        onMutated={fetchTree}
        flatCategories={flatList}
        parentOptions={parentOptions}
      />
    </div>
  );
}
