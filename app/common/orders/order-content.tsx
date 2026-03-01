"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Order, Pagination, OrdersResponse } from "@/app/common/orders/types";
import OrdersHeader from "@/app/common/orders/orders-header";
import OrdersList from "@/app/common/orders/orders-list";
import OrdersEmptyState from "@/app/common/orders/orders-empty-state"
import OrdersLoading from "@/app/common/orders/orders-loading"
import OrdersError from "@/app/common/orders/orders-error";
import OrdersPagination from "@/app/common/orders/orders-pagination";

export default function OrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

  const currentPage = Number(searchParams.get("page")) || 1;

  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage]);

  const fetchOrders = async (page: number) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/orders?page=${page}&limit=10`);

      if (response.status === 401) return;

      if (!response.ok) throw new Error("Failed to fetch orders");

      const result: OrdersResponse = await response.json();
      setOrders(result.data);
      setPagination(result.pagination);
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred";
      setError(message);
      toast({
        title: "Error",
        description: "Failed to load orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    router.push(`/orders?page=${newPage}`);
  };

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrders((prev) => {
      const next = new Set(prev);
      next.has(orderId) ? next.delete(orderId) : next.add(orderId);
      return next;
    });
  };

  if (loading) return <OrdersLoading />;

  if (error) {
    return (
      <OrdersError message={error} onRetry={() => fetchOrders(currentPage)} />
    );
  }

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <OrdersHeader />

        {orders.length === 0 ? (
          <OrdersEmptyState />
        ) : (
          <>
            <OrdersList
              orders={orders}
              expandedOrders={expandedOrders}
              onToggle={toggleOrderExpand}
            />
            <OrdersPagination
              pagination={pagination}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </main>
  );
}
