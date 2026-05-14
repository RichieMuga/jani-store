import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    productName: string;
    price: string;
    images: Array<{
      imageUrl: string;
      isCover: boolean;
    }>;
  };
}

interface OrderSummarySidebarProps {
  cartItems: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  currentStep: "shipping" | "payment" | "confirmation";
  onProceedToPayment?: () => void;
  onCompletePayment?: () => void;
  onBackToShipping?: () => void;
  isProcessing?: boolean;
  canProceed?: boolean;
  mpesaPhone?: string;
}

export default function OrderSummarySidebar({
  cartItems,
  subtotal,
  shipping,
  total,
  currentStep,
  onProceedToPayment,
  onCompletePayment,
  onBackToShipping,
  isProcessing = false,
  canProceed = true,
  mpesaPhone = "",
}: OrderSummarySidebarProps) {
  return (
    <Card className="p-4 sm:p-6 sticky top-24 space-y-6 shadow-lg">
      <div>
        <h3 className="font-bold text-lg text-primaryGreen mb-4">
          Order Summary
        </h3>

        <div className="space-y-3 pb-4 border-b mb-4 max-h-64 overflow-y-auto">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex gap-3 hover:bg-gray-50 p-2 rounded-lg"
            >
              <Image
                src={
                  item.product.images.find((img) => img.isCover)?.imageUrl ||
                  item.product.images[0]?.imageUrl
                }
                alt={item.product.productName}
                className="w-16 h-16 object-cover rounded-lg shadow-sm"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {item.product.productName}
                </p>
                <p className="text-sm text-muted-foreground">
                  Qty: {item.quantity}
                </p>
                <p className="text-sm font-semibold text-primaryGreen">
                  KES{" "}
                  {(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 pb-4 border-b">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span className="font-semibold">KES {subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Shipping</span>
            <span className="font-semibold">
              {shipping > 0 ? `KES ${shipping.toFixed(2)}` : "-"}
            </span>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 bg-gradient-to-r from-green-50 to-emerald-50 -mx-6 px-6 py-4 rounded-lg">
          <span className="font-bold text-lg text-primaryGreen">Total</span>
          <span className="text-2xl font-bold text-primaryGreen">
            KES {total.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {currentStep === "shipping" && onProceedToPayment && (
          <Button
            onClick={onProceedToPayment}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
            size="lg"
            disabled={!canProceed}
          >
            Continue to Payment
          </Button>
        )}

        {currentStep === "payment" && (
          <>
            {onCompletePayment && (
              <Button
                onClick={onCompletePayment}
                disabled={isProcessing || !mpesaPhone}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                size="lg"
              >
                {isProcessing ? "Processing..." : "Complete Payment"}
              </Button>
            )}
            {onBackToShipping && (
              <Button
                onClick={onBackToShipping}
                variant="outline"
                className="w-full"
                disabled={isProcessing}
              >
                Back
              </Button>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
