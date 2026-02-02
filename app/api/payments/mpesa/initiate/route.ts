import { NextRequest, NextResponse } from "next/server";
import { MpesaService } from "@/lib/backend/mpesa";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const initiatePaymentSchema = z.object({
  orderId: z.string().optional(),
  phoneNumber: z.string().min(10, "Valid phone number is required"),
  amount: z.number().min(1, "Amount must be at least 1 KES"),
  description: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = initiatePaymentSchema.parse(body);
    const { orderId, phoneNumber, amount, description } = validated;

    console.log("[M-Pesa Initiate] Request received:", {
      userId: session.user.id,
      hasOrderId: !!orderId,
      amount,
    });

    // If orderId is provided, verify it exists and belongs to user
    if (orderId) {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!order) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }

      // Verify order belongs to authenticated user
      if (order.userId !== session.user.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }

      // Verify order amount matches
      if (parseFloat(order.totalPrice.toString()) !== amount) {
        return NextResponse.json(
          { error: "Amount mismatch with order total" },
          { status: 400 },
        );
      }

      console.log("[M-Pesa Initiate] Payment for existing order:", orderId);
    } else {
      // Payment-first flow: No order yet
      console.log(
        "[M-Pesa Initiate] Payment-first flow - no order created yet",
      );
    }

    // Initialize M-Pesa service and initiate payment
    const mpesa = new MpesaService();

    const result = await mpesa.initiatePayment(
      session.user.id,
      orderId || null, // Pass null if no orderId
      phoneNumber,
      amount,
      description ||
      (orderId
        ? `Payment for Order #${orderId.slice(-8)}`
        : "Payment for Cart"),
    );

    console.log("[M-Pesa Initiate] Payment initiated successfully:", {
      paymentId: result.paymentId,
      checkoutRequestId: result.checkoutRequestId,
      hasOrderId: !!orderId,
    });

    return NextResponse.json({
      success: true,
      message: result.customerMessage || "Payment request sent to your phone",
      paymentId: result.paymentId,
      paymentIdPublic: result.paymentIdPublic,
      checkoutRequestId: result.checkoutRequestId,
      merchantRequestId: result.merchantRequestId,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 },
      );
    }

    console.error("[M-Pesa Initiate] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to initiate payment",
      },
      { status: 500 },
    );
  }
}
