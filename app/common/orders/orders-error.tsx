"use client";

import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrdersErrorProps {
  message: string;
  onRetry: () => void;
}

export default function OrdersError({ message, onRetry }: OrdersErrorProps) {
  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto text-center">
        <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Error Loading Orders</h2>
        <p className="text-muted-foreground mb-4">{message}</p>
        <Button onClick={onRetry}>Try Again</Button>
      </div>
    </main>
  );
}
