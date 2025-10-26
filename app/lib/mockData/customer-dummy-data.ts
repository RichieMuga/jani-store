export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address1: string
  address2?: string
  status: "Active" | "Inactive"
  totalOrders: number
  totalSpent: number
  lastOrder: string
  joinDate: string
  orderCount: number
}

export const mockCustomers: Customer[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarahjohnson@gmail.com",
    phone: "+254723456789",
    address1: "Bluebienia Apartment, Stomia, Nairobi Kenya",
    address2: "Kiboma cort, House 2, Nairobi Kenya",
    status: "Active",
    totalOrders: 31,
    totalSpent: 12333,
    lastOrder: "22/8/2024",
    joinDate: "12/8/2024",
    orderCount: 19,
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarahjohnson@gmail.com",
    phone: "+254723456789",
    address1: "Bluebienia Apartment, Stomia, Nairobi Kenya",
    status: "Active",
    totalOrders: 31,
    totalSpent: 12333,
    lastOrder: "22/8/2024",
    joinDate: "12/8/2024",
    orderCount: 19,
  },
  {
    id: "3",
    name: "Sarah Johnson",
    email: "sarahjohnson@gmail.com",
    phone: "+254723456789",
    address1: "Bluebienia Apartment, Stomia, Nairobi Kenya",
    status: "Active",
    totalOrders: 31,
    totalSpent: 12333,
    lastOrder: "22/8/2024",
    joinDate: "12/8/2024",
    orderCount: 19,
  },
  {
    id: "4",
    name: "Sarah Johnson",
    email: "sarahjohnson@gmail.com",
    phone: "+254723456789",
    address1: "Bluebienia Apartment, Stomia, Nairobi Kenya",
    status: "Active",
    totalOrders: 31,
    totalSpent: 12333,
    lastOrder: "22/8/2024",
    joinDate: "12/8/2024",
    orderCount: 19,
  },
  {
    id: "5",
    name: "Sarah Johnson",
    email: "sarahjohnson@gmail.com",
    phone: "+254723456789",
    address1: "Bluebienia Apartment, Stomia, Nairobi Kenya",
    status: "Active",
    totalOrders: 31,
    totalSpent: 12333,
    lastOrder: "22/8/2024",
    joinDate: "12/8/2024",
    orderCount: 19,
  },
]
