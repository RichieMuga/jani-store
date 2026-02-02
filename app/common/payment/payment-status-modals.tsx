import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  XCircle,
  Smartphone,
  PhoneOff,
  CreditCard,
  X,
  Loader2,
} from "lucide-react";

export type PaymentStatus =
  | "idle"
  | "initiating"
  | "pending"
  | "checking"
  | "success"
  | "failed"
  | "cancelled"
  | "insufficient_funds";

interface PaymentStatusModalsProps {
  status: PaymentStatus;
  error: string | null;
  total: number;
  orderId: string | null;
  phoneNumber: string;
  statusCheckCount: number;
  maxStatusChecks: number;
  message?: string;
  onClose: () => void;
  onRetry: () => void;
}

export default function PaymentStatusModals({
  status,
  error,
  total,
  orderId,
  phoneNumber,
  statusCheckCount,
  maxStatusChecks,
  message,
  onClose,
  onRetry,
}: PaymentStatusModalsProps) {
  // Helper function to format phone number for display
  const formatPhoneNumber = (phone: string): string => {
    let cleaned = phone.replace(/\s+/g, "").replace(/[^0-9]/g, "");
    if (cleaned.startsWith("254")) {
      cleaned = cleaned.substring(3);
    } else if (cleaned.startsWith("0")) {
      cleaned = cleaned.substring(1);
    }
    return `254${cleaned}`;
  };

  // Pending/Checking/Initiating Modal
  if (status === "initiating" || status === "pending" || status === "checking") {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300 relative">
          {status !== "initiating" && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full animate-pulse" />
              <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                <Smartphone className="w-10 h-10 text-primaryGreen animate-bounce" />
              </div>
              <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-20" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">
                {status === "initiating" && "Processing Order..."}
                {status === "pending" && "Check Your Phone"}
                {status === "checking" && "Verifying Payment..."}
              </h2>
              <p className="text-gray-600">
                {status === "initiating" &&
                  "Creating your order and setting up M-Pesa payment"}
                {status === "pending" && (
                  <>
                    Enter your M-Pesa PIN on your phone to complete payment
                    <br />
                    <span className="text-sm font-medium text-primaryGreen">
                      {formatPhoneNumber(phoneNumber)}
                    </span>
                  </>
                )}
                {status === "checking" && "Confirming your payment"}
              </p>
            </div>

            {message && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm text-green-800">{message}</p>
              </div>
            )}

            <div className="flex justify-center gap-2">
              <div
                className="w-2 h-2 bg-primaryGreen rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <div
                className="w-2 h-2 bg-primaryGreen rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <div
                className="w-2 h-2 bg-primaryGreen rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </div>

            <div className="pt-4 border-t space-y-2">
              <p className="text-sm text-gray-500">Amount to pay</p>
              <p className="text-3xl font-bold text-primaryGreen">
                KES {total.toFixed(2)}
              </p>
            </div>

            {orderId && (
              <div className="text-xs text-gray-500 font-mono">
                Order ID: {orderId}
              </div>
            )}

            {statusCheckCount > 0 && (
              <div className="text-xs text-gray-400">
                Checking... ({statusCheckCount}/{maxStatusChecks})
              </div>
            )}

            <Button onClick={onClose} variant="outline" className="w-full">
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Success Modal
  if (status === "success") {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full" />
              <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-green-600 animate-in zoom-in duration-500" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">
                Payment Successful!
              </h2>
              <p className="text-gray-600">Your payment has been confirmed</p>
              <p className="text-sm text-gray-500">
                Redirecting to your order...
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800">
                Amount paid:{" "}
                <span className="font-bold">KES {total.toFixed(2)}</span>
              </p>
              {orderId && (
                <p className="text-xs text-green-700 mt-1 font-mono">
                  Order ID: {orderId}
                </p>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Cancelled Modal
  if (status === "cancelled") {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-red-500 rounded-full" />
              <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                <PhoneOff className="w-12 h-12 text-orange-600" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">
                Payment Cancelled
              </h2>
              <p className="text-gray-600">{error}</p>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-sm text-orange-800">
                You cancelled the M-Pesa payment request on your phone.
                {orderId && (
                  <>
                    <br />
                    <span className="text-xs font-mono mt-2 block">
                      Order ID: {orderId}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={onRetry}
                className="flex-1 bg-primaryGreen hover:bg-green-700"
              >
                Try Again
              </Button>
              <Button onClick={onClose} variant="outline" className="flex-1">
                Close
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Insufficient Funds Modal
  if (status === "insufficient_funds") {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full" />
              <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                <CreditCard className="w-12 h-12 text-yellow-600" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">
                Insufficient Funds
              </h2>
              <p className="text-gray-600">{error}</p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 space-y-2">
              <p className="text-sm text-yellow-800 font-medium">
                Please ensure you have:
              </p>
              <ul className="text-sm text-yellow-800 text-left list-disc list-inside space-y-1">
                <li>At least KES {total.toFixed(2)} in your M-Pesa account</li>
                <li>Sufficient balance to cover transaction fees</li>
              </ul>
              {orderId && (
                <p className="text-xs text-yellow-700 font-mono pt-2 border-t border-yellow-200">
                  Order ID: {orderId}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                onClick={onRetry}
                className="flex-1 bg-primaryGreen hover:bg-green-700"
              >
                Try Again
              </Button>
              <Button onClick={onClose} variant="outline" className="flex-1">
                Close
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Generic Failed Modal
  if (status === "failed" && error) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-red-400 to-orange-600 rounded-full" />
              <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                <XCircle className="w-12 h-12 text-red-600" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">
                Payment Failed
              </h2>
              <p className="text-gray-600">{error}</p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                Please try again or contact support if the issue persists
              </p>
              {orderId && (
                <p className="text-xs text-red-700 mt-2 font-mono">
                  Order ID: {orderId}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                onClick={onRetry}
                className="flex-1 bg-primaryGreen hover:bg-green-700"
              >
                Try Again
              </Button>
              <Button onClick={onClose} variant="outline" className="flex-1">
                Close
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return null;
}
