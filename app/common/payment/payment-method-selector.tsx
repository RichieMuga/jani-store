import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface PaymentMethodSelectorProps {
  paymentMethod: "mpesa" | "card";
  mpesaPhone: string;
  onPaymentMethodChange: (method: "mpesa" | "card") => void;
  onPhoneChange: (phone: string) => void;
  onBackToShipping: () => void;
  onCompletePayment: () => void;
  isProcessing: boolean;
  total: number;
}

export default function PaymentMethodSelector({
  paymentMethod,
  mpesaPhone,
  onPaymentMethodChange,
  onPhoneChange,
  onBackToShipping,
  onCompletePayment,
  isProcessing,
  total,
}: PaymentMethodSelectorProps) {
  return (
    <Card className="p-6 md:p-8 animate-in fade-in slide-in-from-right duration-500 shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Payment Method</h2>

      <div className="space-y-4">
        <div
          onClick={() => onPaymentMethodChange("mpesa")}
          className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
            paymentMethod === "mpesa"
              ? "border-primaryGreen bg-green-50 shadow-md scale-[1.02]"
              : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md">
                M
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">M-Pesa</h3>
                <p className="text-sm text-muted-foreground">
                  Pay with your mobile money
                </p>
              </div>
            </div>
            <div
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                paymentMethod === "mpesa"
                  ? "border-primaryGreen bg-primaryGreen scale-110"
                  : "border-gray-300"
              }`}
            >
              {paymentMethod === "mpesa" && (
                <CheckCircle2 className="w-4 h-4 text-white" />
              )}
            </div>
          </div>
        </div>

        {paymentMethod === "mpesa" && (
          <div className="ml-4 p-5 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl space-y-3 border border-green-100 animate-in fade-in slide-in-from-top duration-300">
            <div>
              <label className="text-sm font-semibold mb-2 block text-gray-700">
                M-Pesa Phone Number
              </label>
              <div className="flex gap-2">
                <div className="w-20 p-3 border-2 border-gray-300 rounded-lg bg-white flex items-center justify-center font-bold text-sm text-gray-700 shadow-sm">
                  +254
                </div>
                <input
                  type="tel"
                  placeholder="712345678"
                  value={mpesaPhone}
                  onChange={(e) => onPhoneChange(e.target.value)}
                  className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primaryGreen focus:border-transparent shadow-sm transition-all duration-200"
                />
              </div>
              <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Enter your M-Pesa number (e.g., 712345678)
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-6 border-t">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            By completing this payment, you agree to our terms
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={onCompletePayment}
            disabled={isProcessing || (paymentMethod === "mpesa" && !mpesaPhone)}
            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg disabled:opacity-50"
            size="lg"
          >
            {isProcessing ? "Processing..." : `Pay KES ${total.toFixed(2)}`}
          </Button>
          <Button
            onClick={onBackToShipping}
            variant="outline"
            size="lg"
            disabled={isProcessing}
          >
            Back
          </Button>
        </div>
      </div>
    </Card>
  );
}
