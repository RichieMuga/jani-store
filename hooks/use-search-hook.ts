import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "@/hooks/use-toast";

const DEFAULT_DEBOUNCE_MS = 400;
const DEFAULT_PAGE_SIZE = 12;

export interface AdminSearchPagination {
  page: number;
  totalPages: number;
  total: number;
}

export interface UseAdminSearchOptions<TResult> {
  /**
   * Base API endpoint, e.g. "/api/categories" or "/api/products/seller".
   * The hook appends ?search=...&page=...&limit=... automatically.
   */
  endpoint: string;

  /**
   * Map each raw API item to the shape your list component expects.
   */
  mapResult: (item: unknown) => TResult;

  /**
   * Extra static query params to always include, e.g. { storeId: "abc" }.
   * Safe to derive from async-loaded state — runSearch recreates whenever
   * these change, so a pending query will re-fire with the updated params.
   */
  extraParams?: Record<string, string>;

  /**
   * When false the hook skips all network calls even if a query is present.
   * Use this when required extraParams (e.g. storeId) are not yet available.
   * Defaults to true.
   */
  enabled?: boolean;

  pageSize?: number;
  debounceMs?: number;
}

export interface UseAdminSearchReturn<TResult> {
  /** Current search query string — bind to your input */
  query: string;
  setQuery: (q: string) => void;

  /** True while a search request is in-flight */
  isSearching: boolean;

  /** Results for the current page */
  results: TResult[];

  /** Error message, if any */
  error: string | null;

  /** Pagination */
  page: number;
  totalPages: number;
  total: number;
  setPage: (p: number) => void;

  /** Whether search mode is active (query is non-empty) */
  isSearchMode: boolean;

  /** Retry the last search */
  retry: () => void;

  /** Clear query and reset all state */
  clear: () => void;
}

export function useAdminSearch<TResult>({
  endpoint,
  mapResult,
  extraParams = {},
  enabled = true,
  pageSize = DEFAULT_PAGE_SIZE,
  debounceMs = DEFAULT_DEBOUNCE_MS,
}: UseAdminSearchOptions<TResult>): UseAdminSearchReturn<TResult> {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(
    async (q: string, p: number) => {
      if (!q.trim() || !enabled) return;

      setIsSearching(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          search: q.trim(),
          page: String(p),
          limit: String(pageSize),
          ...extraParams,
        });

        const res = await fetch(`${endpoint}?${params.toString()}`);

        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          throw new Error(
            (json as { message?: string })?.message ??
            `Search failed (${res.status})`,
          );
        }

        const json = (await res.json()) as {
          data: unknown[];
          pagination: { page: number; totalPages: number; total: number };
        };

        setResults((json.data ?? []).map(mapResult));
        setPage(json.pagination.page);
        setTotalPages(json.pagination.totalPages);
        setTotal(json.pagination.total);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Search failed.";
        setError(message);
        toast({
          title: "Search Error",
          description: message,
          variant: "destructive",
        });
      } finally {
        setIsSearching(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [endpoint, pageSize, enabled, JSON.stringify(extraParams)],
  );

  // Debounce on query change — always resets to page 1
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim() || !enabled) {
      setResults([]);
      setError(null);
      setPage(1);
      setTotalPages(1);
      setTotal(0);
      return;
    }

    debounceRef.current = setTimeout(() => {
      runSearch(query, 1);
    }, debounceMs);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, runSearch, debounceMs, enabled]);

  // Re-run when page changes (only in search mode)
  useEffect(() => {
    if (query.trim() && enabled) {
      runSearch(query, page);
    }
    // page is intentionally the only dep here — query/enabled changes handled above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const retry = useCallback(() => {
    runSearch(query, page);
  }, [runSearch, query, page]);

  const clear = useCallback(() => {
    setQuery("");
  }, []);

  return {
    query,
    setQuery,
    isSearching,
    results,
    error,
    page,
    totalPages,
    total,
    setPage,
    isSearchMode: query.trim().length > 0,
    retry,
    clear,
  };
}
