export interface Shipment {
  id: string
  trackingNumber: string
  carrier: string
  status: "pending" | "in-transit" | "delivered" | "cancelled"
  shippingCost: number
  originalAddress: string
  destinationAddress: string
  customerName: string
  phoneNumber: string
  email: string
  packageContents: string
  weight: string
  dimensions: string
  estimatedDeliveryDate: string
  actualDeliveryDate?: string
  priorityLevel: string
  notes?: string
  insuranceValue?: number
  referenceNumber?: string
  createdDate: string
}

export const dummyShipments: Shipment[] = [
  {
    id: "1",
    trackingNumber: "1Z999AA1234567890",
    carrier: "Wells Fargo",
    status: "in-transit",
    shippingCost: 4000,
    originalAddress: "Nairobi, KE",
    destinationAddress: "Machakos, KE",
    customerName: "Richie Ireri",
    phoneNumber: "+254712345678",
    email: "customer@gmail.com",
    packageContents: "Electronics 3-items",
    weight: "2.5 Kgs",
    dimensions: "30 x 20 x 10",
    estimatedDeliveryDate: "12/15/2025",
    priorityLevel: "Standard",
    createdDate: "Dec 13, 2025",
  },
  {
    id: "2",
    trackingNumber: "1Z999AA1234567891",
    carrier: "FedEx",
    status: "delivered",
    shippingCost: 5500,
    originalAddress: "Mombasa, KE",
    destinationAddress: "Nairobi, KE",
    customerName: "Sarah Johnson",
    phoneNumber: "+254723456789",
    email: "sarah@gmail.com",
    packageContents: "Clothing Package (5 items)",
    weight: "3.2 Kgs",
    dimensions: "40 x 25 x 15",
    estimatedDeliveryDate: "12/10/2025",
    actualDeliveryDate: "12/10/2025",
    priorityLevel: "Express",
    createdDate: "Dec 8, 2025",
  },
  {
    id: "3",
    trackingNumber: "1Z999AA1234567892",
    carrier: "DHL",
    status: "pending",
    shippingCost: 3200,
    originalAddress: "Kisumu, KE",
    destinationAddress: "Nakuru, KE",
    customerName: "John Kipchoge",
    phoneNumber: "+254734567890",
    email: "john@gmail.com",
    packageContents: "Books (10 items)",
    weight: "5.0 Kgs",
    dimensions: "50 x 30 x 20",
    estimatedDeliveryDate: "12/20/2025",
    priorityLevel: "Standard",
    createdDate: "Dec 14, 2025",
  },
  {
    id: "4",
    trackingNumber: "1Z999AA1234567893",
    carrier: "UPS",
    status: "delivered",
    shippingCost: 6000,
    originalAddress: "Eldoret, KE",
    destinationAddress: "Nairobi, KE",
    customerName: "Mary Wanjiru",
    phoneNumber: "+254745678901",
    email: "mary@gmail.com",
    packageContents: "Electronics Package (2 items)",
    weight: "1.8 Kgs",
    dimensions: "25 x 15 x 10",
    estimatedDeliveryDate: "12/12/2025",
    actualDeliveryDate: "12/12/2025",
    priorityLevel: "Express",
    createdDate: "Dec 10, 2025",
  },
  {
    id: "5",
    trackingNumber: "1Z999AA1234567894",
    carrier: "Wells Fargo",
    status: "in-transit",
    shippingCost: 4500,
    originalAddress: "Thika, KE",
    destinationAddress: "Mombasa, KE",
    customerName: "Peter Omondi",
    phoneNumber: "+254756789012",
    email: "peter@gmail.com",
    packageContents: "Furniture (1 item)",
    weight: "15.0 Kgs",
    dimensions: "120 x 80 x 40",
    estimatedDeliveryDate: "12/18/2025",
    priorityLevel: "Standard",
    createdDate: "Dec 12, 2025",
  },
]
