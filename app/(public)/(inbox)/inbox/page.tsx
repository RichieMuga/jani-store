"use client";

import { useState, useEffect, useCallback } from "react";
import { Mail, Star, Trash2, Search, RefreshCw, Inbox } from "lucide-react";
import { useDispatch } from "react-redux";
import { openLoginModal } from "@/lib/frontend/features/modals/loginModalSlice";

// ─── Types ────────────────────────────────────────────────────────────────────

type MessageCategory =
  | "ORDERS"
  | "SHIPPING"
  | "PAYMENTS"
  | "PROMOTIONS"
  | "GENERAL";

interface LinkedOrder {
  id: string;
  orderStatus: string;
}

interface LinkedShipment {
  id: string;
  status: string;
  trackingNumber: string | null;
}

interface Message {
  id: string;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body: string | null;
  category: MessageCategory;
  read: boolean;
  starred: boolean;
  orderId: string | null;
  paymentId: string | null;
  shipmentId: string | null;
  createdAt: string;
  updatedAt: string;
  order: LinkedOrder | null;
  shipment: LinkedShipment | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Category Config ──────────────────────────────────────────────────────────

const CATEGORY_CONFIG: {
  id: string;
  label: string;
  apiValue: string;
}[] = [
    { id: "all", label: "All Messages", apiValue: "all" },
    { id: "ORDERS", label: "Orders", apiValue: "ORDERS" },
    { id: "SHIPPING", label: "Shipping", apiValue: "SHIPPING" },
    { id: "PAYMENTS", label: "Payments", apiValue: "PAYMENTS" },
    { id: "PROMOTIONS", label: "Promotions", apiValue: "PROMOTIONS" },
    { id: "GENERAL", label: "General", apiValue: "GENERAL" },
  ];

// ─── Relative Time Helper ─────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

// ─── Category Badge Colors ────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<MessageCategory, string> = {
  ORDERS: "bg-blue-100 text-blue-700",
  SHIPPING: "bg-amber-100 text-amber-700",
  PAYMENTS: "bg-emerald-100 text-emerald-700",
  PROMOTIONS: "bg-purple-100 text-purple-700",
  GENERAL: "bg-gray-100 text-gray-600",
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function InboxPage() {
  const dispatch = useDispatch();
  const [messages, setMessages] = useState<Message[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, debouncedSearch]);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: "10",
      });
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const res = await fetch(`/api/messages?${params.toString()}`);

      if (res.status === 401) {
        dispatch(openLoginModal());
        return;
      }

      if (!res.ok) throw new Error("Failed to fetch messages");

      const json = await res.json();
      setMessages(json.data);
      setPagination(json.pagination);
      setUnreadCount(json.unreadCount);
    } catch (err) {
      setError("Could not load messages. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedCategory, debouncedSearch]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // PATCH: mark read
  const markAsRead = async (id: string) => {
    const msg = messages.find((m) => m.id === id);
    if (!msg || msg.read) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, read: true } : m)),
    );
    setUnreadCount((c) => Math.max(0, c - 1));
    await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: true }),
    });
  };

  // PATCH: toggle star
  const toggleStar = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const msg = messages.find((m) => m.id === id);
    if (!msg) return;
    const newStarred = !msg.starred;
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, starred: newStarred } : m)),
    );
    await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ starred: newStarred }),
    });
  };

  // DELETE: single message
  const deleteMessage = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const msg = messages.find((m) => m.id === id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (msg && !msg.read) setUnreadCount((c) => Math.max(0, c - 1));
    await fetch(`/api/messages/${id}`, { method: "DELETE" });
  };

  // Category counts from current pagination — show total for "all"
  const getCategoryCount = (catId: string) => {
    if (catId === "all") return pagination?.total ?? 0;
    return messages.filter((m) => m.category === catId).length;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-green">
              <Mail className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Inbox</h1>
            {unreadCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-primary-green/10 px-3 py-1 text-sm font-medium text-primary-green">
                {unreadCount} new
              </span>
            )}
          </div>
          <button
            onClick={fetchMessages}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-4">
          {/* ── Sidebar ──────────────────────────────────────────────────── */}
          <div className="space-y-2">
            <h2 className="px-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Categories
            </h2>
            <nav className="space-y-1">
              {CATEGORY_CONFIG.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSearchTerm("");
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${selectedCategory === cat.id
                      ? "bg-primary-green/10 text-primary-green"
                      : "text-foreground hover:bg-muted"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{cat.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${selectedCategory === cat.id
                          ? "bg-primary-green text-white"
                          : "bg-muted text-muted-foreground"
                        }`}
                    >
                      {cat.id === "all"
                        ? (pagination?.total ?? "—")
                        : messages.filter((m) => m.category === cat.id).length}
                    </span>
                  </div>
                </button>
              ))}
            </nav>
          </div>

          {/* ── Main Content ──────────────────────────────────────────────── */}
          <div className="lg:col-span-3">
            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background py-2 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-green/50"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {/* Loading Skeleton */}
            {loading && (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 animate-pulse rounded-lg border border-border bg-muted/40"
                  />
                ))}
              </div>
            )}

            {/* Message List */}
            {!loading && !error && (
              <>
                <div className="space-y-2">
                  {messages.length > 0 ? (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        onClick={() => markAsRead(message.id)}
                        className={`cursor-pointer rounded-lg border border-border p-4 transition-all hover:border-primary-green/50 hover:shadow-sm ${!message.read ? "bg-primary-green/5" : "bg-card"
                          }`}
                      >
                        <div className="flex items-start gap-4">
                          {/* Star */}
                          <button
                            onClick={(e) => toggleStar(message.id, e)}
                            className="mt-1 shrink-0 text-muted-foreground transition-colors hover:text-primary-green"
                          >
                            <Star
                              className={`h-5 w-5 ${message.starred
                                  ? "fill-primary-green text-primary-green"
                                  : ""
                                }`}
                            />
                          </button>

                          {/* Content */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                              <span
                                className={`text-sm ${!message.read
                                    ? "font-semibold text-foreground"
                                    : "font-medium text-foreground"
                                  }`}
                              >
                                {message.from}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {message.email}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[message.category]
                                  }`}
                              >
                                {message.category.charAt(0) +
                                  message.category.slice(1).toLowerCase()}
                              </span>
                            </div>
                            <p
                              className={`mt-1 truncate text-sm ${!message.read
                                  ? "font-semibold text-foreground"
                                  : "text-muted-foreground"
                                }`}
                            >
                              {message.subject}
                            </p>
                            <p className="mt-1 truncate text-sm text-muted-foreground">
                              {message.preview}
                            </p>
                            {/* Linked badges */}
                            <div className="mt-2 flex flex-wrap gap-2">
                              {message.order && (
                                <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                                  Order: {message.order.orderStatus}
                                </span>
                              )}
                              {message.shipment && (
                                <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
                                  {message.shipment.trackingNumber
                                    ? `Tracking: ${message.shipment.trackingNumber}`
                                    : `Shipment: ${message.shipment.status}`}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Timestamp + Delete */}
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <span className="text-xs text-muted-foreground">
                              {timeAgo(message.createdAt)}
                            </span>
                            <div className="flex items-center gap-1">
                              {!message.read && (
                                <span className="h-2 w-2 rounded-full bg-primary-green" />
                              )}
                              <button
                                onClick={(e) => deleteMessage(message.id, e)}
                                className="rounded p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-border bg-card p-12 text-center">
                      <Inbox className="mx-auto h-12 w-12 text-muted-foreground/30" />
                      <p className="mt-4 text-sm font-medium text-muted-foreground">
                        No messages found
                      </p>
                      {(debouncedSearch || selectedCategory !== "all") && (
                        <button
                          onClick={() => {
                            setSearchTerm("");
                            setSelectedCategory("all");
                          }}
                          className="mt-3 text-xs text-primary-green underline-offset-2 hover:underline"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Showing {(pagination.page - 1) * pagination.limit + 1}–
                      {Math.min(
                        pagination.page * pagination.limit,
                        pagination.total,
                      )}{" "}
                      of {pagination.total}
                    </p>
                    <div className="flex gap-2">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                        className="rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-muted transition-colors"
                      >
                        Previous
                      </button>
                      <button
                        disabled={currentPage === pagination.totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                        className="rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-muted transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
