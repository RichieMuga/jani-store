"use client";

import { useRouter } from "next/navigation";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function OrdersEmptyState() {
  const router = useRouter();

  return (
    <Card className="p-12 text-center border border-border">
      <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
      <p className="text-muted-foreground mb-6">
        You haven&apos;t placed any orders yet. Start shopping to see your orders
        here.
      </p>
      <Button
        className="bg-teal-700 hover:bg-teal-800 text-white"
        onClick={() => router.push("/")}
      >
        Start Shopping
      </Button>
    </Card>
  );
}
