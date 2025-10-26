export interface StoreSettings {
  storeName: string
  email: string
  phone: string
  address: string
  description: string
}

export interface NotificationSettings {
  emailNotifications: boolean
  newOrderNotifications: boolean
  lowStockNotifications: boolean
}

export const mockStoreSettings: StoreSettings = {
  storeName: "Shirts - Promo",
  email: "test@example.com",
  phone: "+254 700 000 000",
  address: "123 Main Street, Nairobi",
  description: "",
}

export const mockNotificationSettings: NotificationSettings = {
  emailNotifications: true,
  newOrderNotifications: true,
  lowStockNotifications: true,
}