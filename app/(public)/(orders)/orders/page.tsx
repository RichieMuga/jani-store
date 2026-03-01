// app/(public)/(my-account)/my-account/orders/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Store,
  CreditCard,
  MapPin,
  ChevronDown,
  ChevronUp,
  Eye,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { openLoginModal } from "@/lib/frontend/features/modals/loginModalSlice";
import { useToast } from "@/hooks/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { format } from "date-fns";

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  product: {
    id: string;
    productName: string;
    price: string;
    images: Array<{
      id: string;
      imageUrl: string;
      isCover: boolean;
    }>;
    store: {
      id: string;
      storeName: string;
    };
  };
}

interface Payment {
  id: string;
  amount: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
}

interface Order {
  id: string;
  orderDate: string;
  subtotal: string;
  shippingCost: string;
  tax: string;
  discountAmount: string;
  totalPrice: string;
  orderStatus: string;
  paidAt: string | null;
  createdAt: string;
  orderItems: OrderItem[];
  payments: Payment[];
  shipment: any | null;
  pickupStation: {
    id: string;
    stationName: string;
    address: string;
    city: string;
  } | null;
  shippingAddress: any | null;
  _count: {
    orderItems: number;
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface OrdersResponse {
  data: Order[];
  pagination: Pagination;
}

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
    PROCESSING: "bg-blue-100 text-blue-800 border-blue-200",
    SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
    DELIVERED: "bg-green-100 text-green-800 border-green-200",
    CANCELLED: "bg-red-100 text-red-800 border-red-200",
    PAID: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };
  return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
};

const getPaymentStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    PROCESSING: "bg-blue-100 text-blue-800",
    COMPLETED: "bg-green-100 text-green-800",
    FAILED: "bg-red-100 text-red-800",
    REFUNDED: "bg-orange-100 text-orange-800",
    CANCELLED: "bg-gray-100 text-gray-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
};

const formatCurrency = (amount: string) => {
  return `KES ${parseFloat(amount).toLocaleString()}`;
};

const formatDate = (dateString: string) => {
  return format(new Date(dateString), "dd/MM/yyyy HH:mm");
};

export default function OrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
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

  // Get current page from URL or default to 1
  const currentPage = Number(searchParams.get("page")) || 1;

  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage]);

  const fetchOrders = async (page: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/orders?page=${page}&limit=10`);

      if (response.status === 401) {
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const result: OrdersResponse = await response.json();
      setOrders(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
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
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  const getPaymentSummary = (payments: Payment[]) => {
    const completedPayments = payments.filter(
      (p) => p.paymentStatus === "COMPLETED",
    );
    const totalPaid = completedPayments.reduce(
      (sum, p) => sum + parseFloat(p.amount),
      0,
    );
    const latestPayment = payments[0];

    return {
      totalPaid,
      status: latestPayment?.paymentStatus || "NO_PAYMENT",
      method: latestPayment?.paymentMethod,
      count: payments.length,
    };
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="max-w-6xl mx-auto text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Error Loading Orders</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => fetchOrders(currentPage)}>Try Again</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="text-muted-foreground mt-1">
            View and track your order history
          </p>
        </div>

        {orders.length === 0 ? (
          <Card className="p-12 text-center border border-border">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
            <p className="text-muted-foreground mb-6">
              You haven't placed any orders yet. Start shopping to see your
              orders here.
            </p>
            <Button
              className="bg-teal-700 hover:bg-teal-800 text-white"
              onClick={() => router.push("/")}
            >
              Start Shopping
            </Button>
          </Card>
        ) : (
          <>
            {/* Orders List */}
            <div className="space-y-4">
              {orders.map((order) => {
                const paymentSummary = getPaymentSummary(order.payments);
                const isExpanded = expandedOrders.has(order.id);

                return (
                  <Collapsible
                    key={order.id}
                    open={isExpanded}
                    onOpenChange={() => toggleOrderExpand(order.id)}
                  >
                    <Card className="border border-border overflow-hidden">
                      {/* Order Header - Always Visible */}
                      <div className="p-6 bg-gray-50/50 border-b">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Order ID
                              </p>
                              <p className="font-mono text-sm">
                                {order.id.slice(0, 8)}...
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Date
                              </p>
                              <p className="text-sm">
                                {formatDate(order.orderDate)}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Total
                              </p>
                              <p className="font-semibold">
                                {formatCurrency(order.totalPrice)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <Badge
                              className={getStatusColor(order.orderStatus)}
                            >
                              {order.orderStatus}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={getPaymentStatusColor(
                                paymentSummary.status,
                              )}
                            >
                              {paymentSummary.status}
                            </Badge>
                            <CollapsibleTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="ml-2"
                              >
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </Button>
                            </CollapsibleTrigger>
                          </div>
                        </div>
                      </div>

                      {/* Order Details - Expandable */}
                      <CollapsibleContent>
                        <div className="p-6 space-y-6">
                          {/* Order Items */}
                          <div>
                            <h3 className="font-semibold mb-3">Order Items</h3>
                            <div className="space-y-4">
                              {order.orderItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex gap-4 p-4 bg-gray-50 rounded-lg"
                                >
                                  {/* Product Image */}
                                  <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                    {item.product.images.find(
                                      (img) => img.isCover,
                                    ) ? (
                                      <img
                                        src={
                                          item.product.images.find(
                                            (img) => img.isCover,
                                          )?.imageUrl
                                        }
                                        alt={item.product.productName}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                                        <Package className="h-8 w-8 text-gray-400" />
                                      </div>
                                    )}
                                  </div>

                                  {/* Product Details */}
                                  <div className="flex-1">
                                    <div className="flex justify-between">
                                      <div>
                                        <h4 className="font-medium">
                                          {item.product.productName}
                                        </h4>
                                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                          <Store className="h-3 w-3" />
                                          {item.product.store.storeName}
                                        </p>
                                      </div>
                                      <div className="text-right">
                                        <p className="font-medium">
                                          {formatCurrency(item.totalPrice)}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                          {item.quantity} x{" "}
                                          {formatCurrency(item.unitPrice)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Order Summary */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Payment Information */}
                            <div>
                              <h3 className="font-semibold mb-3 flex items-center gap-2">
                                <CreditCard className="h-4 w-4" />
                                Payment Information
                              </h3>
                              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">
                                    Subtotal:
                                  </span>
                                  <span>{formatCurrency(order.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">
                                    Shipping:
                                  </span>
                                  <span>
                                    {formatCurrency(order.shippingCost)}
                                  </span>
                                </div>
                                {parseFloat(order.discountAmount) > 0 && (
                                  <div className="flex justify-between text-sm text-green-600">
                                    <span>Discount:</span>
                                    <span>
                                      -{formatCurrency(order.discountAmount)}
                                    </span>
                                  </div>
                                )}
                                <div className="flex justify-between font-medium pt-2 border-t">
                                  <span>Total:</span>
                                  <span>
                                    {formatCurrency(order.totalPrice)}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm pt-2">
                                  <span className="text-muted-foreground">
                                    Payment Status:
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className={getPaymentStatusColor(
                                      paymentSummary.status,
                                    )}
                                  >
                                    {paymentSummary.status}
                                  </Badge>
                                </div>
                                {paymentSummary.method && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                      Payment Method:
                                    </span>
                                    <span>{paymentSummary.method}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Delivery Information */}
                            <div>
                              <h3 className="font-semibold mb-3 flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                Delivery Information
                              </h3>
                              <div className="bg-gray-50 p-4 rounded-lg">
                                {order.pickupStation ? (
                                  <div>
                                    <p className="font-medium">
                                      {order.pickupStation.stationName}
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {order.pickupStation.address}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      {order.pickupStation.city}
                                    </p>
                                    <Badge className="mt-2 bg-blue-100 text-blue-800">
                                      Pickup Station
                                    </Badge>
                                  </div>
                                ) : order.shippingAddress ? (
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      Shipping to your address
                                    </p>
                                    <Badge className="mt-2 bg-green-100 text-green-800">
                                      Home Delivery
                                    </Badge>
                                  </div>
                                ) : (
                                  <p className="text-sm text-muted-foreground">
                                    No delivery information available
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* View Order Details Button */}
                          <div className="flex justify-end">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/orders/${order.id}`}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Order Details
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-8">
                <p className="text-sm text-muted-foreground">
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total,
                  )}{" "}
                  of {pagination.total} orders
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from(
                      { length: pagination.totalPages },
                      (_, i) => i + 1,
                    )
                      .filter((page) => {
                        return (
                          page === 1 ||
                          page === pagination.totalPages ||
                          Math.abs(page - currentPage) <= 2
                        );
                      })
                      .map((page, index, array) => {
                        if (index > 0 && array[index - 1] !== page - 1) {
                          return (
                            <span key={`ellipsis-${page}`} className="px-2">
                              ...
                            </span>
                          );
                        }
                        return (
                          <Button
                            key={page}
                            variant={
                              currentPage === page ? "default" : "outline"
                            }
                            size="sm"
                            onClick={() => handlePageChange(page)}
                            className={
                              currentPage === page
                                ? "bg-teal-700 hover:bg-teal-800"
                                : ""
                            }
                          >
                            {page}
                          </Button>
                        );
                      })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= pagination.totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
