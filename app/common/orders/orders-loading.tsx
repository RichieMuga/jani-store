import { Loader2 } from "lucide-react";

export default function OrdersLoading() {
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
