export interface Store {
  id: string;
  storeName: string;
}
 
export interface PromoCount {
  promoProducts: number;
  promoCategories: number;
  orders: number;
  userUsage: number;
}
 
export interface Promo {
  id: string;
  promoCode: string;
  promoName: string;
  description: string;
  promoType: "PERCENTAGE" | "FIXED_AMOUNT" | "BUY_X_GET_Y" | "FREE_SHIPPING";
  discountValue: number;
  minimumPurchase: number;
  maxDiscountAmount: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usageCount: number;
  perUserLimit: number;
  status: "ACTIVE" | "INACTIVE" | "EXPIRED" | "SCHEDULED";
  storeId: string;
  createdAt: string;
  updatedAt: string;
  store: Store;
  _count: PromoCount;
}
 
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
 
export interface PromosResponse {
  data: Promo[];
  pagination: Pagination;
}
