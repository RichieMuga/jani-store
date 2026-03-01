import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import OrdersContent from "@/app/common/orders/order-content";

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background p-6">
          <div className="max-w-6xl mx-auto flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
          </div>
        </main>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}
