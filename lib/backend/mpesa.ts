import axios from "axios";
import { prisma } from "@/lib/backend/prisma";
import { PaymentStatus, PaymentMethod, PaymentGateway } from "@prisma/client";

export class MpesaService {
  private consumerKey: string;
  private consumerSecret: string;
  private passkey: string;
  private shortCode: string;
  private environment: "sandbox" | "production";
  private baseUrl: string;

  constructor() {
    this.consumerKey = process.env.MPESA_CONSUMER_KEY || "";
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET || "";
    this.passkey = process.env.MPESA_PASSKEY || "";
    this.shortCode = process.env.MPESA_BUSINESS_SHORT_CODE || "";
    this.environment =
      (process.env.MPESA_ENVIRONMENT as "sandbox" | "production") || "sandbox";

    this.baseUrl =
      this.environment === "production"
        ? "https://api.safaricom.co.ke"
        : "https://sandbox.safaricom.co.ke";

    if (!this.consumerKey || !this.consumerSecret) {
      throw new Error("M-Pesa credentials not configured");
    }
  }

  /**
   * Get OAuth access token
   */
  private async getAccessToken(): Promise<string> {
    try {
      const auth = Buffer.from(
        `${this.consumerKey}:${this.consumerSecret}`,
      ).toString("base64");

      const response = await axios.get(
        `${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
        {
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        },
      );

      return response.data.access_token;
    } catch (error: any) {
      console.error(
        "M-Pesa Auth Error:",
        error.response?.data || error.message,
      );
      throw new Error(
        "Failed to authenticate with M-Pesa: " +
        (error.response?.data?.error_description || error.message),
      );
    }
  }

  /**
   * Generate password for STK Push
   */
  private generatePassword(): { password: string; timestamp: string } {
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 14);
    const password = Buffer.from(
      `${this.shortCode}${this.passkey}${timestamp}`,
    ).toString("base64");

    return { password, timestamp };
  }

  /**
   * Format phone number to 254XXXXXXXXX
   */
  private formatPhoneNumber(phone: string): string {
    let cleaned = phone.replace(/\D/g, "");

    if (cleaned.startsWith("0")) {
      cleaned = "254" + cleaned.slice(1);
    } else if (cleaned.startsWith("254")) {
      // Already formatted
    } else if (cleaned.startsWith("+254")) {
      cleaned = cleaned.slice(1);
    } else if (cleaned.length === 9) {
      cleaned = "254" + cleaned;
    }

    return cleaned;
  }

  /**
   * Initiate STK Push payment
   * UPDATED: orderId is now nullable for payment-first flow
   */
  async initiatePayment(
    userId: string,
    orderId: string | null, // CHANGED: Now nullable
    phoneNumber: string,
    amount: number,
    description: string = "Order Payment",
  ) {
    try {
      const accessToken = await this.getAccessToken();
      const { password, timestamp } = this.generatePassword();
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      console.log("[MpesaService] Initiating payment:", {
        userId,
        orderId: orderId || "none (payment-first flow)",
        amount,
        phoneNumber: formattedPhone.slice(0, 6) + "***",
      });

      // Create payment record first
      const payment = await prisma.payment.create({
        data: {
          userId,
          orderId: orderId, // Can be null for payment-first flow
          amount,
          currency: "KES",
          paymentMethod: PaymentMethod.MPESA,
          paymentGateway: PaymentGateway.DARAJA,
          paymentStatus: PaymentStatus.PENDING,
          description,
        },
      });

      // Get callback URL from environment
      const callbackUrl =
        process.env.MPESA_CALLBACK_URL ||
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/payments/mpesa/callback`;

      // Generate account reference based on whether we have an order
      const accountReference = orderId
        ? payment.paymentId // Use payment ID as reference
        : `CART-${payment.paymentId.slice(-8)}`; // Cart payment reference

      const payload = {
        BusinessShortCode: this.shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(amount), // M-Pesa requires integer
        PartyA: formattedPhone,
        PartyB: this.shortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: callbackUrl,
        AccountReference: accountReference,
        TransactionDesc: description,
      };

      console.log("[MpesaService] STK Push Request:", {
        ...payload,
        Password: "***HIDDEN***",
        CallBackURL: callbackUrl,
      });

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpush/v1/processrequest`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        },
      );

      console.log("[MpesaService] STK Push Response:", response.data);

      if (response.data.ResponseCode !== "0") {
        // Update payment status to failed
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            paymentStatus: PaymentStatus.FAILED,
            metadata: {
              error: response.data.ResponseDescription || "STK Push failed",
              response: response.data,
            },
          },
        });
        throw new Error(response.data.ResponseDescription || "STK Push failed");
      }

      // Create M-Pesa payment details
      await prisma.mpesaPayment.create({
        data: {
          paymentId: payment.id,
          merchantRequestId: response.data.MerchantRequestID,
          checkoutRequestId: response.data.CheckoutRequestID,
          phoneNumber: formattedPhone,
          accountReference: accountReference,
          transactionDesc: description,
          paymentMode: "stk_push",
        },
      });

      // Update payment with gateway reference
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          gatewayReference: response.data.CheckoutRequestID,
          paymentStatus: PaymentStatus.PROCESSING,
        },
      });

      console.log("[MpesaService] Payment initiated successfully:", {
        paymentId: payment.id,
        checkoutRequestId: response.data.CheckoutRequestID,
        hasOrderId: !!orderId,
      });

      return {
        success: true,
        paymentId: payment.id,
        paymentIdPublic: payment.paymentId,
        merchantRequestId: response.data.MerchantRequestID,
        checkoutRequestId: response.data.CheckoutRequestID,
        responseCode: response.data.ResponseCode,
        responseDescription: response.data.ResponseDescription,
        customerMessage: response.data.CustomerMessage,
      };
    } catch (error: any) {
      console.error(
        "[MpesaService] STK Push Error:",
        error.response?.data || error.message,
      );
      throw new Error(
        error.response?.data?.errorMessage ||
        error.response?.data?.ResponseDescription ||
        error.message ||
        "Failed to initiate payment",
      );
    }
  }

  /**
   * Query STK Push status
   */
  async queryPaymentStatus(checkoutRequestId: string) {
    try {
      const accessToken = await this.getAccessToken();
      const { password, timestamp } = this.generatePassword();

      const payload = {
        BusinessShortCode: this.shortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      };

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpushquery/v1/query`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        },
      );

      return response.data;
    } catch (error: any) {
      console.error(
        "[MpesaService] Query Error:",
        error.response?.data || error.message,
      );
      throw new Error("Failed to query payment status");
    }
  }

  /**
   * Get failure reason from result code
   */
  private getFailureReason(resultCode: number): string {
    switch (resultCode) {
      case 1:
      case 1001:
        return "INSUFFICIENT_FUNDS";
      case 1032:
        return "USER_CANCELLED";
      case 1037:
        return "TIMEOUT";
      case 2001:
        return "INVALID_INITIATOR";
      default:
        return "GENERAL_FAILURE";
    }
  }

  /**
   * Handle M-Pesa callback - ENHANCED FOR PAYMENT-FIRST FLOW
   */
  async handleCallback(callbackData: any) {
    try {
      const { Body } = callbackData;
      const { stkCallback } = Body;

      const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc } =
        stkCallback;

      console.log("[M-Pesa Callback] Processing:", {
        CheckoutRequestID,
        ResultCode,
        ResultDesc,
      });

      // Find the M-Pesa payment record
      const mpesaPayment = await prisma.mpesaPayment.findUnique({
        where: { checkoutRequestId: CheckoutRequestID },
        include: { payment: true },
      });

      if (!mpesaPayment) {
        console.error(
          "[M-Pesa Callback] Payment not found for CheckoutRequestID:",
          CheckoutRequestID,
        );
        return { success: false, message: "Payment not found" };
      }

      // Process successful payment (ResultCode === 0)
      if (ResultCode === 0) {
        const callbackMetadata = stkCallback.CallbackMetadata?.Item || [];

        const metadataMap: any = {};
        callbackMetadata.forEach((item: any) => {
          metadataMap[item.Name] = item.Value;
        });

        const mpesaReceiptNumber = metadataMap.MpesaReceiptNumber;
        const transactionDate = metadataMap.TransactionDate
          ? new Date(metadataMap.TransactionDate.toString())
          : new Date();
        const phoneNumber = metadataMap.PhoneNumber?.toString();
        const amount = metadataMap.Amount;

        console.log("[M-Pesa Callback] Payment successful:", {
          mpesaReceiptNumber,
          amount,
          phoneNumber,
          hasOrderId: !!mpesaPayment.payment.orderId,
        });

        // Update M-Pesa payment details
        await prisma.mpesaPayment.update({
          where: { id: mpesaPayment.id },
          data: {
            resultCode: ResultCode,
            resultDesc: ResultDesc,
            mpesaReceiptNumber,
            transactionDate,
            phoneNumber: phoneNumber || mpesaPayment.phoneNumber,
            transactionAmount: amount,
          },
        });

        // Update payment status to COMPLETED
        await prisma.payment.update({
          where: { id: mpesaPayment.paymentId },
          data: {
            paymentStatus: PaymentStatus.COMPLETED,
            gatewayTransactionId: mpesaReceiptNumber,
            completedAt: transactionDate,
            metadata: {
              mpesaCallback: callbackMetadata,
              resultCode: ResultCode,
              mpesaReceiptNumber,
            },
          },
        });

        // Update order status ONLY if order exists
        // For payment-first flow, order might not exist yet
        if (mpesaPayment.payment.orderId) {
          await prisma.order.update({
            where: { id: mpesaPayment.payment.orderId },
            data: {
              orderStatus: "PAID",
              paidAt: transactionDate,
            },
          });

          console.log(
            "[M-Pesa Callback] Order updated to PAID:",
            mpesaPayment.payment.orderId,
          );
        } else {
          console.log(
            "[M-Pesa Callback] Payment successful but no order yet (payment-first flow)",
          );
        }

        return {
          success: true,
          message: "Payment completed successfully",
          mpesaReceiptNumber,
          resultCode: ResultCode,
        };
      } else {
        // Payment failed - determine specific failure reason
        const failureReason = this.getFailureReason(ResultCode);

        console.log("[M-Pesa Callback] Payment failed:", {
          ResultCode,
          ResultDesc,
          failureReason,
        });

        // Log specific failure types
        if (ResultCode === 1032) {
          console.log("[M-Pesa Callback] User cancelled payment on phone");
        } else if (ResultCode === 1 || ResultCode === 1001) {
          console.log("[M-Pesa Callback] Insufficient funds in M-Pesa account");
        } else if (ResultCode === 1037) {
          console.log("[M-Pesa Callback] Request timeout");
        }

        // Update M-Pesa payment details with result code
        await prisma.mpesaPayment.update({
          where: { id: mpesaPayment.id },
          data: {
            resultCode: ResultCode,
            resultDesc: ResultDesc,
          },
        });

        // Update payment status to FAILED with detailed metadata
        await prisma.payment.update({
          where: { id: mpesaPayment.paymentId },
          data: {
            paymentStatus: PaymentStatus.FAILED,
            metadata: {
              error: ResultDesc,
              resultCode: ResultCode,
              failureReason: failureReason,
              timestamp: new Date().toISOString(),
            },
          },
        });

        // DO NOT update order to failed - keep it as PENDING for retry
        // For payment-first flow, order doesn't even exist yet, which is perfect!

        return {
          success: false,
          message: ResultDesc || "Payment failed",
          resultCode: ResultCode,
          failureReason: failureReason,
        };
      }
    } catch (error: any) {
      console.error("[M-Pesa Callback] Error handling callback:", error);
      throw error;
    }
  }

  /**
   * Verify payment by checking status
   */
  async verifyPayment(paymentId: string) {
    try {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          mpesaDetails: true,
        },
      });

      if (!payment || !payment.mpesaDetails) {
        throw new Error("Payment not found");
      }

      if (payment.paymentStatus === PaymentStatus.COMPLETED) {
        return {
          verified: true,
          status: "completed",
          mpesaReceiptNumber: payment.mpesaDetails.mpesaReceiptNumber,
        };
      }

      // Query M-Pesa for current status
      const statusResponse = await this.queryPaymentStatus(
        payment.mpesaDetails.checkoutRequestId!,
      );

      return {
        verified: statusResponse.ResultCode === "0",
        status: statusResponse.ResultCode === "0" ? "completed" : "pending",
        resultDesc: statusResponse.ResultDesc,
        resultCode: statusResponse.ResultCode,
      };
    } catch (error: any) {
      console.error("[MpesaService] Payment verification error:", error);
      throw error;
    }
  }
}
