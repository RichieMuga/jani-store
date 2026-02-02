import { useState, useEffect } from "react";

export type PaymentStatus =
  | "idle"
  | "initiating"
  | "pending"
  | "checking"
  | "success"
  | "failed"
  | "cancelled"
  | "insufficient_funds";

interface PaymentResponse {
  success: boolean;
  message?: string;
  paymentId?: string;
  paymentIdPublic?: string;
  checkoutRequestId?: string;
  merchantRequestId?: string;
  error?: string;
}

interface UsePaymentProcessingProps {
  cartId: string;
  total: number;
  selectedShippingMethod: "home-delivery" | "pickup-station" | null;
  selectedAddressId: string | null;
  selectedStationId: string | null;
  shippingCost: number | null;
}

export function usePaymentProcessing({
  cartId,
  total,
  selectedShippingMethod,
  selectedAddressId,
  selectedStationId,
  shippingCost,
}: UsePaymentProcessingProps) {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentResponse | null>(null);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [statusCheckCount, setStatusCheckCount] = useState(0);
  const [checkStatusInterval, setCheckStatusInterval] =
    useState<NodeJS.Timeout | null>(null);
  const [pendingOrderData, setPendingOrderData] = useState<any>(null);
  const maxStatusChecks = 8; // 8 checks * 15 seconds = 2 minutes

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (checkStatusInterval) {
        clearInterval(checkStatusInterval);
      }
    };
  }, [checkStatusInterval]);

  const formatPhoneNumber = (phone: string): string => {
    let cleaned = phone.replace(/\s+/g, "").replace(/[^0-9]/g, "");

    if (cleaned.startsWith("254")) {
      cleaned = cleaned.substring(3);
    } else if (cleaned.startsWith("0")) {
      cleaned = cleaned.substring(1);
    }

    return `254${cleaned}`;
  };

  const createOrder = async (
    cartData: any,
    mpesaReceiptNumber?: string,
    checkoutRequestId?: string,
  ) => {
    if (!cartData) {
      throw new Error("Cart data not available");
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

    const orderItems = cartData.cartItems.map((item: any) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    const orderPayload: any = {
      items: orderItems,
      shippingMethod: selectedShippingMethod,
      shippingCost: shippingCost || 0,
      // CRITICAL: Mark as COMPLETED so stock gets decremented
      paymentStatus: "COMPLETED",
      mpesaReceiptNumber: mpesaReceiptNumber,
      checkoutRequestId: checkoutRequestId, // To link payment to order
    };

    if (selectedShippingMethod === "home-delivery" && selectedAddressId) {
      orderPayload.shippingAddressId = selectedAddressId;
    }

    if (selectedShippingMethod === "pickup-station" && selectedStationId) {
      orderPayload.pickupStationId = selectedStationId;
    }

    console.log("[Payment Hook] Creating order with payload:", orderPayload);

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
    console.log("[Payment Hook] Order created successfully:", orderData);

    const orderId = orderData.data?.id;

    if (!orderId) {
      console.error(
        "[Payment Hook] Unexpected order response structure:",
        orderData,
      );
      throw new Error("Order creation failed - no order ID in response");
    }

    return orderId;
  };

  const checkPaymentStatus = async (
    checkoutRequestId: string,
    cartData: any,
  ) => {
    try {
      const currentCount = statusCheckCount + 1;
      setStatusCheckCount(currentCount);

      if (currentCount > maxStatusChecks) {
        console.log("[Payment Hook] Max status checks reached");
        setPaymentStatus("failed");
        setPaymentError(
          "Payment timeout - please check your M-Pesa messages and contact support if payment was deducted.",
        );
        if (checkStatusInterval) {
          clearInterval(checkStatusInterval);
          setCheckStatusInterval(null);
        }
        return;
      }

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

      console.log(
        "[Payment Hook] Checking status with checkoutRequestId:",
        checkoutRequestId,
      );

      const response = await fetch(
        `${baseUrl}/api/payments/mpesa/check-status?checkoutRequestId=${checkoutRequestId}&query=true`,
      );

      if (!response.ok) {
        console.error("[Payment Hook] Status check failed:", response.status);
        return;
      }

      const data = await response.json();

      console.log("[Payment Hook] Payment status response:", data);

      if (data.mpesaStatus && data.mpesaStatus.ResultCode !== undefined) {
        const resultCode = data.mpesaStatus.ResultCode.toString();
        const resultDesc = data.mpesaStatus.ResultDesc;
        const mpesaReceiptNumber = data.mpesaStatus.MpesaReceiptNumber;

        console.log("[Payment Hook] M-Pesa Result:", {
          resultCode,
          resultDesc,
          mpesaReceiptNumber,
        });

        if (resultCode === "0") {
          // Payment successful - NOW create the order
          setPaymentStatus("checking");

          try {
            console.log("[Payment Hook] Payment confirmed! Creating order...");
            const orderId = await createOrder(
              cartData,
              mpesaReceiptNumber,
              checkoutRequestId, // Pass this to link payment to order
            );
            setCreatedOrderId(orderId);
            setPaymentStatus("success");

            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }

            // Redirect to order details page after 3 seconds
            console.log(
              "[Payment Hook] Order created, redirecting in 3 seconds to:",
              orderId,
            );
            setTimeout(() => {
              window.location.href = `/orders/${orderId}`;
            }, 3000);
          } catch (orderError) {
            console.error("[Payment Hook] Failed to create order:", orderError);
            setPaymentStatus("failed");
            setPaymentError(
              "Payment successful but order creation failed. Please contact support with your M-Pesa receipt: " +
              mpesaReceiptNumber,
            );
            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }
          }
        } else if (resultCode === "1032") {
          // User cancelled - no order created
          setPaymentStatus("cancelled");
          setPaymentError("You cancelled the payment request on your phone.");
          if (checkStatusInterval) {
            clearInterval(checkStatusInterval);
            setCheckStatusInterval(null);
          }
        } else if (
          resultCode === "1" ||
          resultCode === "1001" ||
          resultDesc?.toLowerCase().includes("insufficient")
        ) {
          // Insufficient funds - no order created
          setPaymentStatus("insufficient_funds");
          setPaymentError(
            "Insufficient funds. Please ensure you have enough balance in your M-Pesa account.",
          );
          if (checkStatusInterval) {
            clearInterval(checkStatusInterval);
            setCheckStatusInterval(null);
          }
        } else {
          // Other failures - no order created
          setPaymentStatus("failed");
          setPaymentError(resultDesc || "Payment failed. Please try again.");
          if (checkStatusInterval) {
            clearInterval(checkStatusInterval);
            setCheckStatusInterval(null);
          }
        }
      } else if (data.payment) {
        // Fallback: Check payment status from database
        const status = data.payment.paymentStatus;

        if (status === "COMPLETED") {
          setPaymentStatus("checking");

          try {
            console.log("[Payment Hook] Payment completed, creating order...");
            const orderId = await createOrder(cartData);
            setCreatedOrderId(orderId);
            setPaymentStatus("success");

            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }

            setTimeout(() => {
              window.location.href = `/orders/${orderId}`;
            }, 3000);
          } catch (orderError) {
            console.error("[Payment Hook] Failed to create order:", orderError);
            setPaymentStatus("failed");
            setPaymentError(
              "Payment successful but order creation failed. Please contact support.",
            );
            if (checkStatusInterval) {
              clearInterval(checkStatusInterval);
              setCheckStatusInterval(null);
            }
          }
        } else if (status === "FAILED") {
          setPaymentStatus("failed");
          setPaymentError("Payment was declined or failed");
          if (checkStatusInterval) {
            clearInterval(checkStatusInterval);
            setCheckStatusInterval(null);
          }
        }
      }
    } catch (err) {
      console.error("[Payment Hook] Error checking payment status:", err);
    }
  };

  const initiateMpesaPayment = async (mpesaPhone: string, cartData: any) => {
    const formattedPhone = formatPhoneNumber(mpesaPhone);

    if (!formattedPhone || formattedPhone.length !== 12) {
      setPaymentError("Please enter a valid phone number");
      return;
    }

    setPaymentStatus("initiating");
    setPaymentError(null);
    setStatusCheckCount(0);
    setPendingOrderData(cartData); // Store for later use

    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

      console.log("[Payment Hook] Initiating M-Pesa payment (no order yet)...");

      // Initiate M-Pesa payment WITHOUT creating order first
      const paymentResponse = await fetch(
        `${baseUrl}/api/payments/mpesa/initiate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phoneNumber: formattedPhone,
            amount: total,
            description: `Payment for cart ${cartId.slice(-8)}`,
            // Note: No orderId yet - payment first, then order
          }),
        },
      );

      const paymentResult: PaymentResponse = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.success) {
        throw new Error(paymentResult.error || "Failed to initiate payment");
      }

      console.log("[Payment Hook] M-Pesa payment initiated:", paymentResult);
      setPaymentData(paymentResult);
      setPaymentStatus("pending");

      if (!paymentResult.checkoutRequestId) {
        throw new Error("No checkout request ID received from M-Pesa");
      }

      // Start polling for payment status
      const interval = setInterval(() => {
        if (paymentResult.checkoutRequestId) {
          checkPaymentStatus(paymentResult.checkoutRequestId, cartData);
        }
      }, 15000); // Check every 15 seconds

      setCheckStatusInterval(interval);
    } catch (err) {
      console.error("[Payment Hook] Payment initiation error:", err);
      setPaymentStatus("failed");
      setPaymentError(
        err instanceof Error ? err.message : "Failed to initiate payment",
      );
    }
  };

  const resetPayment = () => {
    setPaymentStatus("idle");
    setPaymentError(null);
    setPaymentData(null);
    setStatusCheckCount(0);
    setCreatedOrderId(null);
    setPendingOrderData(null);
    if (checkStatusInterval) {
      clearInterval(checkStatusInterval);
      setCheckStatusInterval(null);
    }
  };

  const closeModal = () => {
    if (checkStatusInterval) {
      clearInterval(checkStatusInterval);
      setCheckStatusInterval(null);
    }
    setPaymentStatus("idle");
    setPaymentError(null);
    setStatusCheckCount(0);
  };

  return {
    paymentStatus,
    paymentError,
    paymentData,
    createdOrderId,
    statusCheckCount,
    maxStatusChecks,
    initiateMpesaPayment,
    resetPayment,
    closeModal,
  };
}
