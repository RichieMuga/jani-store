export interface Refund {
  id: string
  productName: string
  orderId: string
  customerEmail: string
  reason: string
  refundAmount: number
  status: "Pending" | "Approved" | "Rejected" | "Completed"
  requestDate: string
}

export const mockRefunds: Refund[] = [
  {
    id: "1",
    productName: "Premium T-shirt",
    orderId: "ORD-001",
    customerEmail: "richiemugambi4@gmail.com",
    reason: "Too fucking small",
    refundAmount: 2000,
    status: "Pending",
    requestDate: "11/12/25",
  },
  {
    id: "2",
    productName: "Premium T-shirt",
    orderId: "ORD-002",
    customerEmail: "richiemugambi4@gmail.com",
    reason: "Too fucking small",
    refundAmount: 2000,
    status: "Pending",
    requestDate: "11/12/25",
  },
  {
    id: "3",
    productName: "Premium T-shirt",
    orderId: "ORD-003",
    customerEmail: "richiemugambi4@gmail.com",
    reason: "Too fucking small",
    refundAmount: 2000,
    status: "Pending",
    requestDate: "11/12/25",
  },
]

export const refundStats = {
  totalReturns: 3,
  totalReturnsDescription: "All return requests",
  pendingReturns: 3,
  pendingReturnsDescription: "Awaiting reviews",
  completedRefunds: 0,
  completedRefundsDescription: "Completed refunds",
}
