"use client"

import { useParams, useRouter } from "next/navigation"
import { useDispatch } from "react-redux"
import { openEditCustomerModal } from "@/lib/frontend/features/modals/customerModalSlice"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { mockCustomers } from "@/lib/frontend/mockData/customer-dummy-data"
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, DollarSign, Calendar, Users } from "lucide-react"

export default function CustomerDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const dispatch = useDispatch()
  const customerId = params.id as string

  const customer = mockCustomers.find((c) => c.id === customerId)

  if (!customer) {
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-center text-muted-foreground">Customer not found</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <div className="mb-6 flex items-center gap-3 pb-4 border-b border-border">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold">{customer.name}</h1>
            <p className="text-sm text-muted-foreground">ID: {customer.id}</p>
          </div>
        </div>

        {/* Profile Card */}
        <Card className="p-8 text-center mb-6 border border-border">
          <div className="w-24 h-24 rounded-full bg-lightGray mx-auto mb-4" />
          <h2 className="text-2xl font-bold">{customer.name}</h2>
          <p className="text-muted-foreground">{customer.email}</p>
          <Badge className="mt-3 bg-active text-primaryGreen hover:bg-active">{customer.status}</Badge>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-6 border border-border text-center">
            <ShoppingBag className="h-8 w-8 text-primaryGreen mx-auto mb-2" />
            <p className="text-2xl font-bold">{customer.totalOrders}</p>
            <p className="text-sm text-muted-foreground">Total orders</p>
          </Card>
          <Card className="p-6 border border-border text-center">
            <DollarSign className="h-8 w-8 text-primaryGreen mx-auto mb-2" />
            <p className="text-2xl font-bold">KES {customer.totalSpent.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Total spent</p>
          </Card>
          <Card className="p-6 border border-border text-center">
            <Calendar className="h-8 w-8 text-primaryGreen mx-auto mb-2" />
            <p className="text-2xl font-bold">{customer.lastOrder}</p>
            <p className="text-sm text-muted-foreground">Last order</p>
          </Card>
          <Card className="p-6 border border-border text-center">
            <Users className="h-8 w-8 text-primaryGreen mx-auto mb-2" />
            <p className="text-2xl font-bold">{customer.joinDate}</p>
            <p className="text-sm text-muted-foreground">Customer since</p>
          </Card>
        </div>

        {/* Contact Information */}
        <Card className="p-6 border border-border mb-6">
          <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-primaryGreen mt-1" />
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground">{customer.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-primaryGreen mt-1" />
              <div>
                <p className="text-sm font-medium">Phone number</p>
                <p className="text-sm text-muted-foreground">{customer.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primaryGreen mt-1" />
              <div>
                <p className="text-sm font-medium">Address 1</p>
                <p className="text-sm text-muted-foreground">{customer.address1}</p>
              </div>
            </div>
            {customer.address2 && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primaryGreen mt-1" />
                <div>
                  <p className="text-sm font-medium">Address 2</p>
                  <p className="text-sm text-muted-foreground">{customer.address2}</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button onClick={() => dispatch(openEditCustomerModal(customerId))} variant="outline" className="flex-1">
            Edit Customer
          </Button>
          <Button className="flex-1 bg-primaryGreen hover:bg-secondaryDarkGreen text-white">Send Email</Button>
        </div>
      </div>
    </main>
  )
}
