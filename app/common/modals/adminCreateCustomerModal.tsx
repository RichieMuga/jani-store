"use client"

import type React from "react"

import { useDispatch, useSelector } from "react-redux"
import { closeAddCustomerModal } from "@/lib/frontend/features/modals/customerModalSlice"
import type { RootState } from "@/lib/frontend/store"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

export function AddCustomerModal() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.customerModal.isAddCustomerOpen)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    status: "Active",
  })

  const handleClose = () => {
    dispatch(closeAddCustomerModal())
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      address: "",
      status: "Active",
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add new customer</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Enter the customer&apos;s information below. All fields are required.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="fullName" className="text-sm font-medium">
              Full Name <span className="text-red">*</span>
            </Label>
            <Input
              id="fullName"
              placeholder="Enter the customer's full name"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address <span className="text-red">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter the customer's email address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="phone" className="text-sm font-medium">
              Phone number <span className="text-red">*</span>
            </Label>
            <Input
              id="phone"
              placeholder="Enter the customer's phone number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="address" className="text-sm font-medium">
              Address <span className="text-red">*</span>
            </Label>
            <Input
              id="address"
              placeholder="Enter customer's address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="status" className="text-sm font-medium">
              Status
            </Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1 bg-primaryGreen hover:bg-secondaryDarkGreen text-white">
              Add Customer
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
