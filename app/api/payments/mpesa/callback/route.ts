import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";

/**
 * M-Pesa Callback Handler
 *
 * This endpoint receives payment status updates from M-Pesa's API.
 *
 * M-Pesa Result Codes:
 * - 0: Success - Payment completed successfully
 * - 1: Insufficient Funds - User doesn't have enough balance
 * - 1001: Insufficient Funds (alternative code)
 * - 1032: Request Cancelled by User - User declined/cancelled the payment
 * - 1037: DS Timeout - Request timed out
 * - 2001: Invalid Initiator Information
 * - Other codes: Various system failures
 */

interface MpesaCallbackBody {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: Array<{
          Name: string;
          Value: any;
        }>;
      };
    };
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: MpesaCallbackBody = await req.json();

    console.log(
      "[M-Pesa Callback] Received callback:",
      JSON.stringify(body, null, 2),
    );

    const { stkCallback } = body.Body;
    const {
      MerchantRequestID,
      CheckoutRequestID,
      ResultCode,
      ResultDesc,
      CallbackMetadata,
    } = stkCallback;

    // Find the payment record
    const mpesaPayment = await prisma.mpesaPayment.findUnique({
      where: { checkoutRequestId: CheckoutRequestID },
      include: {
        payment: {
          include: {
            order: true,
          },
        },
      },
    });

    if (!mpesaPayment) {
      console.error(
        "[M-Pesa Callback] Payment not found for CheckoutRequestID:",
        CheckoutRequestID,
      );
      return NextResponse.json(
        {
          ResultCode: 1,
          ResultDesc: "Payment record not found",
        },
        { status: 404 },
      );
    }

    // Determine payment status based on result code
    let paymentStatus: "PENDING" | "COMPLETED" | "FAILED" = "FAILED";
    let shouldUpdateOrder = false;
    let mpesaReceiptNumber: string | null = null;
    let transactionDate: Date | null = null;
    let phoneNumber: string | null = null;

    if (ResultCode === 0) {
      // Payment successful
      paymentStatus = "COMPLETED";
      shouldUpdateOrder = true;

      // Extract metadata if available
      if (CallbackMetadata?.Item) {
        const metadata = CallbackMetadata.Item;

        mpesaReceiptNumber =
          metadata.find((item) => item.Name === "MpesaReceiptNumber")?.Value ||
          null;
        phoneNumber =
          metadata
            .find((item) => item.Name === "PhoneNumber")
            ?.Value?.toString() || null;

        const transactionDateValue = metadata.find(
          (item) => item.Name === "TransactionDate",
        )?.Value;
        if (transactionDateValue) {
          // M-Pesa returns date as number like 20240102153045 (YYYYMMDDHHmmss)
          const dateStr = transactionDateValue.toString();
          const year = parseInt(dateStr.substring(0, 4));
          const month = parseInt(dateStr.substring(4, 6)) - 1; // JS months are 0-indexed
          const day = parseInt(dateStr.substring(6, 8));
          const hour = parseInt(dateStr.substring(8, 10));
          const minute = parseInt(dateStr.substring(10, 12));
          const second = parseInt(dateStr.substring(12, 14));
          transactionDate = new Date(year, month, day, hour, minute, second);
        }
      }

      console.log("[M-Pesa Callback] Payment successful:", {
        checkoutRequestId: CheckoutRequestID,
        receiptNumber: mpesaReceiptNumber,
        phone: phoneNumber,
      });
    } else if (ResultCode === 1032) {
      // User cancelled
      console.log(
        "[M-Pesa Callback] Payment cancelled by user:",
        CheckoutRequestID,
      );
      paymentStatus = "FAILED";
    } else if (ResultCode === 1 || ResultCode === 1001) {
      // Insufficient funds
      console.log("[M-Pesa Callback] Insufficient funds:", CheckoutRequestID);
      paymentStatus = "FAILED";
    } else {
      // Other failure
      console.log(
        "[M-Pesa Callback] Payment failed with code:",
        ResultCode,
        ResultDesc,
      );
      paymentStatus = "FAILED";
    }

    // Update M-Pesa payment record
    await prisma.mpesaPayment.update({
      where: { id: mpesaPayment.id },
      data: {
        resultCode: ResultCode,
        resultDesc: ResultDesc,
        mpesaReceiptNumber: mpesaReceiptNumber,
        transactionDate: transactionDate,
      },
    });

    // Update main payment record
    await prisma.payment.update({
      where: { id: mpesaPayment.paymentId },
      data: {
        paymentStatus: paymentStatus,
        completedAt: paymentStatus === "COMPLETED" ? new Date() : null,
      },
    });

    // Update order if payment successful
    if (shouldUpdateOrder && mpesaPayment.payment.orderId) {
      await prisma.order.update({
        where: { id: mpesaPayment.payment.orderId },
        data: {
          orderStatus: "PAID",
          paidAt: new Date(),
        },
      });

      console.log(
        "[M-Pesa Callback] Order updated to PAID:",
        mpesaPayment.payment.orderId,
      );
    }

    // Return success response to M-Pesa
    return NextResponse.json({
      ResultCode: 0,
      ResultDesc: "Callback processed successfully",
    });
  } catch (error: any) {
    console.error("[M-Pesa Callback] Error processing callback:", error);

    // Return error to M-Pesa
    return NextResponse.json(
      {
        ResultCode: 1,
        ResultDesc: "Error processing callback",
      },
      { status: 500 },
    );
  }
}
