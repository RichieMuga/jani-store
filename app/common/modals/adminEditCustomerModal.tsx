"use client"

import type React from "react"

import { useDispatch, useSelector } from "react-redux"
import { closeEditCustomerModal } from "@/lib/frontend/features/modals/customerModalSlice"
import type { RootState } from "@/lib/frontend/store"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { mockCustomers } from "@/lib/frontend/mockData/customer-dummy-data"

export function EditCustomerModal() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.customerModal.isEditCustomerOpen)
  const editingCustomerId = useSelector((state: RootState) => state.customerModal.editingCustomerId)

  const customer = mockCustomers.find((c) => c.id === editingCustomerId)

  const [formData, setFormData] = useState({
    fullName: customer?.name || "",
    email: customer?.email || "",
    phone: customer?.phone || "",
    address: customer?.address1 || "",
    status: customer?.status || "Active",
    totalOrders: customer?.totalOrders || 0,
    totalSpent: customer?.totalSpent || 0,
    joinDate: customer?.joinDate || "",
    lastOrder: customer?.lastOrder || "",
  })

  const handleClose = () => {
    dispatch(closeEditCustomerModal())
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Customer</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Update the customer&apos;s information below. Required fields are marked with *, and critical fields like email
            and financial data are read-only.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="fullName" className="text-sm font-medium">
              Full Name <span className="text-red">*</span>
            </Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address
            </Label>
            <Input id="email" type="email" value={formData.email} disabled className="mt-1 bg-lightGray" />
          </div>

          <div>
            <Label htmlFor="phone" className="text-sm font-medium">
              Phone number <span className="text-red">*</span>
            </Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="address" className="text-sm font-medium">
              Address <span className="text-red">*</span>
            </Label>
            <Select value={formData.address} onValueChange={(value:any) => setFormData({ ...formData, address: value })}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="123 Main St, New York, NY 10001">123 Main St, New York, NY 10001</SelectItem>
                <SelectItem value="456 Oak Ave, Los Angeles, CA 90001">456 Oak Ave, Los Angeles, CA 90001</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="status" className="text-sm font-medium">
              Status
            </Label>
            <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-lightGray p-4 rounded-lg space-y-3 mt-6">
            <p className="text-sm font-medium text-foreground">Read-Only Information</p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">Total Orders</Label>
                <Input value={formData.totalOrders} disabled className="mt-1 bg-white" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Total Spent</Label>
                <Input value={formData.totalSpent} disabled className="mt-1 bg-white" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">Join Date</Label>
                <Input value={formData.joinDate} disabled className="mt-1 bg-white" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Last order</Label>
                <Input value={formData.lastOrder} disabled className="mt-1 bg-white" />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1 bg-primaryGreen hover:bg-secondaryDarkGreen text-white">
              Update Customer
            </Button>
            <Button type="button" variant="outline" className="flex-1 bg-transparent" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
