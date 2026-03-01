export interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  product: {
    id: string;
    productName: string;
    price: string;
    images: Array<{
      id: string;
      imageUrl: string;
      isCover: boolean;
    }>;
    store: {
      id: string;
      storeName: string;
    };
  };
}

export interface Payment {
  id: string;
  amount: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderDate: string;
  subtotal: string;
  shippingCost: string;
  tax: string;
  discountAmount: string;
  totalPrice: string;
  orderStatus: string;
  paidAt: string | null;
  createdAt: string;
  orderItems: OrderItem[];
  payments: Payment[];
  shipment: any | null;
  pickupStation: {
    id: string;
    stationName: string;
    address: string;
    city: string;
  } | null;
  shippingAddress: any | null;
  _count: {
    orderItems: number;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrdersResponse {
  data: Order[];
  pagination: Pagination;
}

export interface PaymentSummary {
  totalPaid: number;
  status: string;
  method: string | undefined;
  count: number;
}
