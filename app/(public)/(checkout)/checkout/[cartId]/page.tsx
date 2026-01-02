"use client";

import { useState, useEffect } from "react";
import ShippingMethodSelector from "@/app/common/checkout/shipping-method-selector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Smartphone,
  PhoneOff,
  CreditCard,
} from "lucide-react";

interface CheckoutPageProps {
  params: {
    cartId: string;
  };
}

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

interface CartData {
  id: string;
  userId: string;
  cartItems: CartItem[];
  summary: {
    itemCount: number;
    subtotal: string;
  };
}

interface PaymentResponse {
  success: boolean;
  message?: string;
  paymentId?: string;
  paymentIdPublic?: string;
  checkoutRequestId?: string;
  merchantRequestId?: string;
  error?: string;
}

type PaymentStatus =
  | "idle"
  | "initiating"
  | "pending"
  | "checking"
  | "success"
  | "failed"
  | "cancelled"
  | "insufficient_funds";

export default function CheckoutPage({ params }: CheckoutPageProps) {
  const { cartId } = params;

  const [currentStep, setCurrentStep] = useState<
    "shipping" | "payment" | "confirmation"
  >("shipping");
  const [selectedShippingMethod, setSelectedShippingMethod] = useState<
    "home-delivery" | "pickup-station" | null
  >(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [selectedStationId, setSelectedStationId] = useState<string | null>(
    null,
  );
  const [shippingCost, setShippingCost] = useState<number | null>(null);

  const [cartData, setCartData] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"mpesa" | "card">("mpesa");
  const [mpesaPhone, setMpesaPhone] = useState("");

  // Payment processing states
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentResponse | null>(null);
  const [checkStatusInterval, setCheckStatusInterval] =
    useState<NodeJS.Timeout | null>(null);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [statusCheckCount, setStatusCheckCount] = useState(0);
  const [maxStatusChecks] = useState(40); // 40 checks * 3 seconds = 2 minutes

  // Fetch cart data
  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

        const response = await fetch(`${baseUrl}/api/cart`);

        if (!response.ok) {
          throw new Error("Failed to fetch cart data");
        }

        const result = await response.json();
        setCartData(result.data);

        console.log("[Checkout] Cart data loaded:", result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("[Checkout] Error fetching cart:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [cartId]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (checkStatusInterval) {
        clearInterval(checkStatusInterval);
      }
    };
  }, [checkStatusInterval]);

  const handleShippingMethodSelect = (
    method: "home-delivery" | "pickup-station",
  ) => {
    setSelectedShippingMethod(method);
    setShippingCost(null);
    setSelectedAddressId(null);
    setSelectedStationId(null);
    console.log("[Checkout] Shipping method selected:", method);
  };

  const handleAddressSelect = (addressId: string) => {
    setSelectedAddressId(addressId);
    setShippingCost(500);
    console.log("[Checkout] Address selected:", addressId);
  };

  const handleStationSelect = (stationId: string) => {
    setSelectedStationId(stationId);
    setShippingCost(300);
    console.log("[Checkout] Station selected:", stationId);
  };

  const handleProceedToPayment = () => {
    if (!selectedShippingMethod) {
      alert("Please select a shipping method");
      return;
    }

    if (selectedShippingMethod === "home-delivery" && !selectedAddressId) {
      alert("Please select a delivery address");
      return;
    }

    if (selectedShippingMethod === "pickup-station" && !selectedStationId) {
      alert("Please select a pickup station");
      return;
    }

    console.log("[Checkout] Proceeding to payment with:", {
      cartId,
      shippingMethod: selectedShippingMethod,
      addressId: selectedAddressId,
      stationId: selectedStationId,
      shippingCost,
    });

    setCurrentStep("payment");
  };

  const formatPhoneNumber = (phone: string): string => {
    let cleaned = phone.replace(/\s+/g, "").replace(/[^0-9]/g, "");

    if (cleaned.startsWith("254")) {
      cleaned = cleaned.substring(3);
    } else if (cleaned.startsWith("0")) {
      cleaned = cleaned.substring(1);
    }

    return `254${cleaned}`;
  };

  const checkPaymentStatus = async (
    paymentId: string,
    checkoutRequestId: string,
  ) => {
    try {
      setStatusCheckCount((prev) => prev + 1);

      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const response = await fetch(
        `${baseUrl}/api/payments/mpesa/check-status?paymentId=${paymentId}&query=true`,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to check payment status");
      }

      console.log("[Checkout] Payment status response:", data);

      if (data.payment) {
        const status = data.payment.paymentStatus;

        // Also check M-Pesa status if available
        if (data.mpesaStatus && data.mpesaStatus.ResultCode !== undefined) {
          const resultCode = data.mpesaStatus.ResultCode;
          const resultDesc = data.mpesaStatus.ResultDesc;

          console.log("[Checkout] M-Pesa Result:", { resultCode, resultDesc });

          // Handle different result codes
          if (resultCode === "0") {
            // Success
            setPaymentStatus("success");
            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }
            setTimeout(() => {
              setCurrentStep("confirmation");
            }, 2000);
          } else if (resultCode === "1032") {
            // User cancelled
            setPaymentStatus("cancelled");
            setPaymentError(
              "Payment cancelled. You cancelled the payment request on your phone.",
            );
            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }
          } else if (
            resultCode === "1" ||
            resultCode === "1001" ||
            resultDesc?.toLowerCase().includes("insufficient")
          ) {
            // Insufficient funds
            setPaymentStatus("insufficient_funds");
            setPaymentError(
              "Insufficient funds. Please ensure you have enough balance in your M-Pesa account.",
            );
            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }
          } else {
            // Other failures
            setPaymentStatus("failed");
            setPaymentError(
              resultDesc || "Payment failed. Please try again.",
            );
            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }
          }
        } else if (status === "COMPLETED") {
          setPaymentStatus("success");
          if (checkStatusInterval) {
            clearInterval(checkStatusInterval);
            setCheckStatusInterval(null);
          }
          setTimeout(() => {
            setCurrentStep("confirmation");
          }, 2000);
        } else if (status === "FAILED") {
          setPaymentStatus("failed");
          setPaymentError("Payment was declined or failed");
          if (checkStatusInterval) {
            clearInterval(checkStatusInterval);
            setCheckStatusInterval(null);
          }
        }
      }

      // Stop checking if max attempts reached
      if (statusCheckCount >= maxStatusChecks) {
        setPaymentStatus("failed");
        setPaymentError(
          "Payment timeout - please check your M-Pesa messages and contact support if payment was deducted.",
        );
        if (checkStatusInterval) {
          clearInterval(checkStatusInterval);
          setCheckStatusInterval(null);
        }
      }
    } catch (err) {
      console.error("[Checkout] Error checking payment status:", err);
    }
  };

  const createOrder = async () => {
    if (!cartData) {
      throw new Error("Cart data not available");
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const orderItems = cartData.cartItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    const orderPayload: any = {
      items: orderItems,
      shippingMethod: selectedShippingMethod,
      shippingCost: shippingCost || 0,
    };

    if (selectedShippingMethod === "home-delivery" && selectedAddressId) {
      orderPayload.shippingAddressId = selectedAddressId;
    }

    if (selectedShippingMethod === "pickup-station" && selectedStationId) {
      orderPayload.pickupStationId = selectedStationId;
    }

    console.log("[Checkout] Creating order with payload:", orderPayload);

    const response = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.error || errorData.message || "Failed to create order",
      );
    }

    const orderData = await response.json();
    console.log("[Checkout] Order created successfully:", orderData);

    const orderId = orderData.data?.id;

    if (!orderId) {
      console.error(
        "[Checkout] Unexpected order response structure:",
        orderData,
      );
      throw new Error("Order creation failed - no order ID in response");
    }

    return orderId;
  };

  const initiateMpesaPayment = async () => {
    const formattedPhone = formatPhoneNumber(mpesaPhone);

    if (!formattedPhone || formattedPhone.length !== 12) {
      setPaymentError("Please enter a valid phone number");
      return;
    }

    setPaymentStatus("initiating");
    setPaymentError(null);
    setStatusCheckCount(0);

    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      // Step 1: Create order from cart
      console.log("[Checkout] Step 1: Creating order...");
      const orderId = await createOrder();
      setCreatedOrderId(orderId);
      console.log("[Checkout] Order created with ID:", orderId);

      // Step 2: Initiate M-Pesa payment
      console.log("[Checkout] Step 2: Initiating M-Pesa payment...");
      const paymentResponse = await fetch(
        `${baseUrl}/api/payments/mpesa/initiate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            phoneNumber: formattedPhone,
            amount: total,
            description: `Payment for Order ${orderId.slice(-8)}`,
          }),
        },
      );

      const paymentResult: PaymentResponse = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.success) {
        throw new Error(paymentResult.error || "Failed to initiate payment");
      }

      console.log("[Checkout] M-Pesa payment initiated:", paymentResult);
      setPaymentData(paymentResult);
      setPaymentStatus("pending");

      // Step 3: Start polling for payment status
      const interval = setInterval(() => {
        if (paymentResult.paymentId && paymentResult.checkoutRequestId) {
          checkPaymentStatus(
            paymentResult.paymentId,
            paymentResult.checkoutRequestId,
          );
        }
      }, 3000); // Check every 3 seconds

      setCheckStatusInterval(interval);
    } catch (err) {
      console.error("[Checkout] Payment initiation error:", err);
      setPaymentStatus("failed");
      setPaymentError(
        err instanceof Error ? err.message : "Failed to initiate payment",
      );
    }
  };

  const handleCompletePayment = () => {
    if (paymentMethod === "mpesa") {
      initiateMpesaPayment();
    } else {
      console.log("[Checkout] Card payment not yet implemented");
      alert("Card payment is not available yet. Please use M-Pesa.");
    }
  };

  const resetPayment = () => {
    setPaymentStatus("idle");
    setPaymentError(null);
    setPaymentData(null);
    setStatusCheckCount(0);
    if (checkStatusInterval) {
      clearInterval(checkStatusInterval);
      setCheckStatusInterval(null);
    }
  };

  const retryPayment = () => {
    resetPayment();
    // Keep the same phone number for convenience
    setTimeout(() => {
      initiateMpesaPayment();
    }, 500);
  };

  // Calculate totals
  const subtotal = cartData ? parseFloat(cartData.summary.subtotal) : 0;
  const shipping = shippingCost || 0;
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primaryGreen" />
          <p className="text-lg font-medium text-gray-700">
            Loading your cart...
          </p>
        </div>
      </div>
    );
  }

  if (error || !cartData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50">
        <Card className="p-8 max-w-md shadow-xl">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-red-600">Error</h2>
            <p className="text-gray-600">
              {error || "Failed to load cart data"}
            </p>
            <Button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700"
            >
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (cartData.cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-green-50">
        <Card className="p-8 max-w-md shadow-xl text-center space-y-4">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Cart is Empty</h2>
          <p className="text-gray-600">
            Add some items to your cart before checking out
          </p>
          <Button
            onClick={() => (window.location.href = "/")}
            className="bg-primaryGreen hover:bg-green-700"
          >
            Continue Shopping
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
      {/* M-Pesa Payment Modal/Overlay */}
      {(paymentStatus === "initiating" ||
        paymentStatus === "pending" ||
        paymentStatus === "checking") && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="text-center space-y-4">
              {/* Animated Phone Icon */}
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full animate-pulse" />
                <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                  <Smartphone className="w-10 h-10 text-primaryGreen animate-bounce" />
                </div>
                <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-20" />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {paymentStatus === "initiating" && "Processing Order..."}
                  {paymentStatus === "pending" && "Check Your Phone"}
                  {paymentStatus === "checking" && "Verifying Payment..."}
                </h2>
                <p className="text-gray-600">
                  {paymentStatus === "initiating" &&
                    "Creating your order and setting up M-Pesa payment"}
                  {paymentStatus === "pending" && (
                    <>
                      Enter your M-Pesa PIN on your phone to complete payment
                      <br />
                      <span className="text-sm font-medium text-primaryGreen">
                        {formatPhoneNumber(mpesaPhone)}
                      </span>
                    </>
                  )}
                  {paymentStatus === "checking" && "Confirming your payment"}
                </p>
              </div>

              {paymentData?.message && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">
                    {paymentData.message}
                  </p>
                </div>
              )}

              {/* Loading animation */}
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

              {createdOrderId && (
                <div className="text-xs text-gray-500 font-mono">
                  Order ID: {createdOrderId}
                </div>
              )}

              {/* Progress indicator */}
              {statusCheckCount > 0 && (
                <div className="text-xs text-gray-400">
                  Checking... ({statusCheckCount}/{maxStatusChecks})
                </div>
              )}

              <Button
                onClick={resetPayment}
                variant="outline"
                className="w-full"
              >
                Cancel Payment
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Success Modal */}
      {paymentStatus === "success" && (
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
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">
                  Amount paid:{" "}
                  <span className="font-bold">KES {total.toFixed(2)}</span>
                </p>
                {createdOrderId && (
                  <p className="text-xs text-green-700 mt-1 font-mono">
                    Order ID: {createdOrderId}
                  </p>
                )}
              </div>

              <p className="text-sm text-gray-500">
                Redirecting to confirmation...
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Cancelled Modal */}
      {paymentStatus === "cancelled" && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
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
                <p className="text-gray-600">{paymentError}</p>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-sm text-orange-800">
                  You cancelled the M-Pesa payment request on your phone.
                  {createdOrderId && (
                    <>
                      <br />
                      <span className="text-xs font-mono mt-2 block">
                        Order ID: {createdOrderId}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={retryPayment}
                  className="flex-1 bg-primaryGreen hover:bg-green-700"
                >
                  Try Again
                </Button>
                <Button
                  onClick={() => setCurrentStep("shipping")}
                  variant="outline"
                  className="flex-1"
                >
                  Back
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Insufficient Funds Modal */}
      {paymentStatus === "insufficient_funds" && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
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
                <p className="text-gray-600">{paymentError}</p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 space-y-2">
                <p className="text-sm text-yellow-800 font-medium">
                  Please ensure you have:
                </p>
                <ul className="text-sm text-yellow-800 text-left list-disc list-inside space-y-1">
                  <li>At least KES {total.toFixed(2)} in your M-Pesa account</li>
                  <li>Sufficient balance to cover transaction fees</li>
                </ul>
                {createdOrderId && (
                  <p className="text-xs text-yellow-700 font-mono pt-2 border-t border-yellow-200">
                    Order ID: {createdOrderId}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={retryPayment}
                  className="flex-1 bg-primaryGreen hover:bg-green-700"
                >
                  Try Again
                </Button>
                <Button
                  onClick={() => setCurrentStep("shipping")}
                  variant="outline"
                  className="flex-1"
                >
                  Back
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Generic Error Modal */}
      {paymentStatus === "failed" && paymentError && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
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
                <p className="text-gray-600">{paymentError}</p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">
                  Please try again or contact support if the issue persists
                </p>
                {createdOrderId && (
                  <p className="text-xs text-red-700 mt-2 font-mono">
                    Order ID: {createdOrderId}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={retryPayment}
                  className="flex-1 bg-primaryGreen hover:bg-green-700"
                >
                  Try Again
                </Button>
                <Button
                  onClick={() => setCurrentStep("shipping")}
                  variant="outline"
                  className="flex-1"
                >
                  Back
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Checkout Header */}
      <div className="bg-white border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primaryGreen">
                Checkout
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {cartData.summary.itemCount}{" "}
                {cartData.summary.itemCount === 1 ? "item" : "items"}
              </p>
            </div>

            {/* Progress Indicator */}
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

      {/* Checkout Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {currentStep === "shipping" && (
              <div className="animate-in fade-in slide-in-from-left duration-500">
                <ShippingMethodSelector
                  onSelectShippingMethod={handleShippingMethodSelect}
                  onSelectAddress={handleAddressSelect}
                  onSelectPickupStation={handleStationSelect}
                />
              </div>
            )}

            {currentStep === "payment" && (
              <Card className="p-6 md:p-8 animate-in fade-in slide-in-from-right duration-500 shadow-lg">
                <h2 className="text-2xl font-bold mb-6 text-gray-900">
                  Payment Method
                </h2>

                <div className="space-y-4">
                  {/* M-Pesa Option */}
                  <div
                    onClick={() => setPaymentMethod("mpesa")}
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
                          <h3 className="font-semibold text-gray-900">
                            M-Pesa
                          </h3>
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

                  {/* M-Pesa Phone Number Input */}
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
                            onChange={(e) => setMpesaPhone(e.target.value)}
                            className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primaryGreen focus:border-transparent shadow-sm transition-all duration-200"
                          />
                        </div>
                        <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Enter your M-Pesa number (e.g., 712345678 or
                          0712345678)
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Card Payment Option */}
                  <div
                    onClick={() => setPaymentMethod("card")}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                      paymentMethod === "card"
                        ? "border-blue-500 bg-blue-50 shadow-md scale-[1.02]"
                        : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md">
                          <svg
                            className="w-6 h-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                            />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            Credit/Debit Card
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Coming soon
                          </p>
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                          paymentMethod === "card"
                            ? "border-blue-500 bg-blue-500 scale-110"
                            : "border-gray-300"
                        }`}
                      >
                        {paymentMethod === "card" && (
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Payment Notice */}
                  {paymentMethod === "card" && (
                    <div className="ml-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 animate-in fade-in slide-in-from-top duration-300">
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-sm text-yellow-800">
                          Card payment is not yet available. Please use M-Pesa.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-6 border-t">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-800 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      By completing this payment, you agree to our terms and
                      conditions
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={handleCompletePayment}
                      disabled={
                        paymentStatus !== "idle" ||
                        (paymentMethod === "mpesa" && !mpesaPhone) ||
                        paymentMethod === "card"
                      }
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      size="lg"
                    >
                      {paymentStatus !== "idle" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        `Pay KES ${total.toFixed(2)}`
                      )}
                    </Button>
                    <Button
                      onClick={() => setCurrentStep("shipping")}
                      variant="outline"
                      size="lg"
                      disabled={paymentStatus !== "idle"}
                      className="hover:bg-gray-100"
                    >
                      Back
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {currentStep === "confirmation" && (
              <Card className="p-6 md:p-8 animate-in fade-in zoom-in duration-500 shadow-2xl">
                <div className="text-center space-y-6">
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full animate-pulse" />
                    <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-14 h-14 text-green-600 animate-in zoom-in duration-700" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-gray-900">
                      Order Confirmed!
                    </h2>
                    <p className="text-gray-600 text-lg">
                      Your order has been placed and paid successfully
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 space-y-2">
                    <p className="text-sm text-gray-600">Total Amount Paid</p>
                    <p className="text-4xl font-bold text-primaryGreen">
                      KES {total.toFixed(2)}
                    </p>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <p>A confirmation email has been sent to your inbox</p>
                    {createdOrderId && (
                      <p className="font-mono">
                        Order ID:{" "}
                        <span className="font-semibold text-gray-900">
                          {createdOrderId}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() =>
                        (window.location.href = `/orders/${createdOrderId}`)
                      }
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
                      size="lg"
                    >
                      View Order Details
                    </Button>
                    <Button
                      onClick={() => (window.location.href = "/")}
                      variant="outline"
                      size="lg"
                      className="flex-1"
                    >
                      Continue Shopping
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-4 sm:p-6 sticky top-24 space-y-6 shadow-lg animate-in fade-in slide-in-from-right duration-500">
              <div>
                <h3 className="font-bold text-lg text-primaryGreen mb-4">
                  Order Summary
                </h3>

                {/* Cart Items */}
                <div className="space-y-3 pb-4 border-b border-border mb-4 max-h-64 overflow-y-auto">
                  {cartData.cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 hover:bg-gray-50 p-2 rounded-lg transition-colors duration-200"
                    >
                      <img
                        src={
                          item.product.images.find((img) => img.isCover)
                            ?.imageUrl || item.product.images[0]?.imageUrl
                        }
                        alt={item.product.productName}
                        className="w-16 h-16 object-cover rounded-lg shadow-sm"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate text-gray-900">
                          {item.product.productName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity}
                        </p>
                        <p className="text-sm font-semibold text-primaryGreen">
                          KES{" "}
                          {(
                            parseFloat(item.product.price) * item.quantity
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 pb-4 border-b border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-semibold text-gray-900">
                      KES {subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-semibold text-gray-900">
                      {shippingCost !== null
                        ? `KES ${shipping.toFixed(2)}`
                        : "-"}
                    </span>
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-4 bg-gradient-to-r from-green-50 to-emerald-50 -mx-6 px-6 py-4 rounded-lg">
                  <span className="font-bold text-lg text-primaryGreen">
                    Total
                  </span>
                  <span className="text-2xl font-bold text-primaryGreen">
                    KES {total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 sm:space-y-3">
                {currentStep === "shipping" && (
                  <Button
                    onClick={handleProceedToPayment}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-200"
                    size="lg"
                    disabled={!selectedShippingMethod || shippingCost === null}
                  >
                    Continue to Payment
                  </Button>
                )}

                {currentStep === "payment" && (
                  <>
                    <Button
                      onClick={handleCompletePayment}
                      disabled={
                        paymentStatus !== "idle" ||
                        (paymentMethod === "mpesa" && !mpesaPhone) ||
                        paymentMethod === "card"
                      }
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      size="lg"
                    >
                      {paymentStatus !== "idle" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        "Complete Payment"
                      )}
                    </Button>
                    <Button
                      onClick={() => setCurrentStep("shipping")}
                      variant="outline"
                      className="w-full hover:bg-gray-100"
                      disabled={paymentStatus !== "idle"}
                    >
                      Back to Shipping
                    </Button>
                  </>
                )}

                {currentStep === "confirmation" && (
                  <Button
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 shadow-lg"
                    size="lg"
                    disabled
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Order Confirmed
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
