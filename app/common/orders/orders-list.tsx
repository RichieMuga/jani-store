"use client";

import { Order } from "@/app/common/orders/types";
import OrderCard from "@/app/common/orders/order-card";

interface OrdersListProps {
  orders: Order[];
  expandedOrders: Set<string>;
  onToggle: (id: string) => void;
}

export default function OrdersList({
  orders,
  expandedOrders,
  onToggle,
}: OrdersListProps) {
  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          isExpanded={expandedOrders.has(order.id)}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}
