import { prisma } from "./prisma";
import { MessageCategory, Prisma } from "@prisma/client";

interface CreateMessageInput {
  userId: string;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body?: string;
  category: MessageCategory;
  orderId?: string;
  paymentId?: string;
  shipmentId?: string;
}

// Accept optional transaction client
type TxClient = Prisma.TransactionClient;

export async function createMessage(input: CreateMessageInput, tx?: TxClient) {
  const client = tx || prisma;
  return client.message.create({ data: input });
}

// Pre-built helpers for common events
export const Messages = {
  deliveryRescheduled: (
    userId: string,
    orderId: string,
    shipmentId: string,
    newDate: Date,
    reason: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Delivery Update",
        email: "shipping@yourstore.com",
        subject: "Your delivery has been rescheduled",
        preview: `Your delivery has been rescheduled to ${newDate.toLocaleDateString()}. Reason: ${reason}`,
        category: MessageCategory.SHIPPING,
        orderId,
        shipmentId,
      },
      tx,
    ),

  orderConfirmed: (
    userId: string,
    orderId: string,
    orderRef: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Order Confirmation",
        email: "orders@janistore.com",
        subject: `Your Order ${orderRef} has been confirmed`,
        preview: "We've received your order and it's being processed.",
        category: MessageCategory.ORDERS,
        orderId,
      },
      tx,
    ),

  orderPending: (
    userId: string,
    orderId: string,
    orderRef: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Order Received",
        email: "orders@yourstore.com",
        subject: `We received your order ${orderRef}`,
        preview:
          "Your order is pending payment confirmation. We'll update you once it's confirmed.",
        category: MessageCategory.ORDERS,
        orderId,
      },
      tx,
    ),

  orderShipped: (
    userId: string,
    orderId: string,
    trackingNumber: string,
    shipmentId: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Shipping Update",
        email: "shipping@janistore.com",
        subject: "Your package is on the way!",
        preview: `Your order has shipped. Tracking number: ${trackingNumber}`,
        category: MessageCategory.SHIPPING,
        orderId,
        shipmentId,
      },
      tx,
    ),

  orderDelivered: (
    userId: string,
    orderId: string,
    shipmentId: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Delivery Notification",
        email: "shipping@yourstore.com",
        subject: "Your package has been delivered",
        preview:
          "Your order has been successfully delivered. Thank you for shopping with us!",
        category: MessageCategory.SHIPPING,
        orderId,
        shipmentId,
      },
      tx,
    ),

  paymentReceived: (
    userId: string,
    orderId: string,
    paymentId: string,
    amount: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Payment Confirmation",
        email: "payments@janistore.com",
        subject: "Payment received",
        preview: `We've received your payment of ${amount}. Your invoice is available in your account.`,
        category: MessageCategory.PAYMENTS,
        orderId,
        paymentId,
      },
      tx,
    ),

  orderProcessing: (userId: string, orderId: string, tx?: TxClient) =>
    createMessage(
      {
        userId,
        from: "Order Update",
        email: "orders@yourstore.com",
        subject: "Your order is being processed",
        preview:
          "Great news! Your order is now being prepared and will be shipped soon.",
        category: MessageCategory.ORDERS,
        orderId,
      },
      tx,
    ),

  orderCancelled: (userId: string, orderId: string, tx?: TxClient) =>
    createMessage(
      {
        userId,
        from: "Order Cancelled",
        email: "orders@yourstore.com",
        subject: "Your order has been cancelled",
        preview:
          "Your order has been cancelled. If you paid, a refund will be processed shortly.",
        category: MessageCategory.ORDERS,
        orderId,
      },
      tx,
    ),

  promoApplied: (
    userId: string,
    orderId: string,
    promoCode: string,
    discount: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Promo Applied",
        email: "orders@yourstore.com",
        subject: `Promo code ${promoCode} applied to your order`,
        preview: `You saved KES ${discount} on your order using code ${promoCode}.`,
        category: MessageCategory.PROMOTIONS,
        orderId,
      },
      tx,
    ),

  deliveryFailed: (
    userId: string,
    orderId: string,
    shipmentId: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Delivery Attempt Failed",
        email: "shipping@yourstore.com",
        subject: "We couldn't deliver your package",
        preview:
          "We attempted to deliver your package but were unsuccessful. We'll retry soon.",
        category: MessageCategory.SHIPPING,
        orderId,
        shipmentId,
      },
      tx,
    ),

  shipmentCancelled: (
    userId: string,
    orderId: string,
    shipmentId: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Shipment Cancelled",
        email: "shipping@yourstore.com",
        subject: "Your shipment has been cancelled",
        preview:
          "Your shipment has been cancelled. Please contact support if you have questions.",
        category: MessageCategory.SHIPPING,
        orderId,
        shipmentId,
      },
      tx,
    ),

  returnRequested: (
    userId: string,
    orderId: string,
    shipmentId: string,
    reason: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Return Request Received",
        email: "returns@yourstore.com",
        subject: "Your return request has been received",
        preview: `We've received your return request. Reason: ${reason}. Awaiting approval.`,
        category: MessageCategory.ORDERS,
        orderId,
        shipmentId,
      },
      tx,
    ),

  returnApproved: (
    userId: string,
    orderId: string,
    shipmentId: string,
    trackingNumber: string,
    tx?: TxClient,
  ) =>
    createMessage(
      {
        userId,
        from: "Return Approved",
        email: "returns@yourstore.com",
        subject: "Your return has been approved",
        preview: `Your return has been approved. Return tracking number: ${trackingNumber}.`,
        category: MessageCategory.ORDERS,
        orderId,
        shipmentId,
      },
      tx,
    ),
};
