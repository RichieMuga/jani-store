import { format } from "date-fns";
import { Payment, PaymentSummary } from "./types";

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
    PROCESSING: "bg-blue-100 text-blue-800 border-blue-200",
    SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
    DELIVERED: "bg-green-100 text-green-800 border-green-200",
    CANCELLED: "bg-red-100 text-red-800 border-red-200",
    PAID: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };
  return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
};

export const getPaymentStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    PROCESSING: "bg-blue-100 text-blue-800",
    COMPLETED: "bg-green-100 text-green-800",
    FAILED: "bg-red-100 text-red-800",
    REFUNDED: "bg-orange-100 text-orange-800",
    CANCELLED: "bg-gray-100 text-gray-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
};

export const formatCurrency = (amount: string): string => {
  return `KES ${parseFloat(amount).toLocaleString()}`;
};

export const formatDate = (dateString: string): string => {
  return format(new Date(dateString), "dd/MM/yyyy HH:mm");
};

export const getPaymentSummary = (payments: Payment[]): PaymentSummary => {
  const completedPayments = payments.filter(
    (p) => p.paymentStatus === "COMPLETED"
  );
  const totalPaid = completedPayments.reduce(
    (sum, p) => sum + parseFloat(p.amount),
    0
  );
  const latestPayment = payments[0];

  return {
    totalPaid,
    status: latestPayment?.paymentStatus || "NO_PAYMENT",
    method: latestPayment?.paymentMethod,
    count: payments.length,
  };
};
