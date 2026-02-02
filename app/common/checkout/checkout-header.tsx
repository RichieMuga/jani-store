import { ChevronRight } from "lucide-react";

interface CheckoutHeaderProps {
  currentStep: "shipping" | "payment" | "confirmation";
  itemCount: number;
}

export default function CheckoutHeader({
  currentStep,
  itemCount,
}: CheckoutHeaderProps) {
  return (
    <div className="bg-white border-b border-border sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-primaryGreen">
              Checkout
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span
              className={`px-3 py-1 rounded-full transition-all duration-300 ${
                currentStep === "shipping"
                  ? "bg-primaryGreen text-white shadow-lg scale-105"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              1. Shipping
            </span>
            <ChevronRight size={16} className="text-muted-foreground" />
            <span
              className={`px-3 py-1 rounded-full transition-all duration-300 ${
                currentStep === "payment"
                  ? "bg-primaryGreen text-white shadow-lg scale-105"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              2. Payment
            </span>
            <ChevronRight size={16} className="text-muted-foreground" />
            <span
              className={`px-3 py-1 rounded-full transition-all duration-300 ${
                currentStep === "confirmation"
                  ? "bg-primaryGreen text-white shadow-lg scale-105"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              3. Confirm
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
