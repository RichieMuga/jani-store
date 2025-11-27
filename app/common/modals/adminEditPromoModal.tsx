"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X } from "lucide-react"
import { useAppDispatch,useAppSelector } from "@/lib/frontend/hooks/hook"
import { closeEditModal } from "@/lib/frontend/features/modals/promoModalSlice"

export function EditPromoModal() {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector((state) => state.promoModals.isEditOpen)
  const selectedPromo = useAppSelector((state) => state.promoModals.selectedPromo)
  const [formData, setFormData] = useState({
    promoName: "",
    code: "",
    type: "% off",
    discountAmount: "",
    usageLimit: "",
    usageLimitSecond: "",
    status: "active",
    startDate: "",
    endDate: "",
  })

  useEffect(() => {
    if (selectedPromo) {
      setFormData({
        promoName: selectedPromo.name || "",
        code: selectedPromo.code || "",
        type: selectedPromo.type || "% off",
        discountAmount: selectedPromo.discountAmount || "",
        usageLimit: selectedPromo.usageLimit?.toString() || "",
        usageLimitSecond: selectedPromo.usageLimit?.toString() || "",
        status: selectedPromo.status || "active",
        startDate: selectedPromo.startDate || "",
        endDate: selectedPromo.endDate || "",
      })
    }
  }, [selectedPromo])

  const handleClose = () => {
    dispatch(closeEditModal())
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader className="relative">
          <DialogTitle className="text-center text-xl font-semibold">Edit Promos</DialogTitle>
          <button onClick={handleClose} className="absolute right-0 top-0 text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </DialogHeader>

        <p className="text-center text-sm text-gray-600 mb-6">Update promotions for couponds and discounts and etc.</p>

        <div className="space-y-4">
          <div>
            <Label htmlFor="promoName" className="text-sm font-medium">
              Promo name <span className="text-red">*</span>
            </Label>
            <Input
              id="promoName"
              name="promoName"
              value={formData.promoName}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="code" className="text-sm font-medium">
              Code <span className="text-red">*</span>
            </Label>
            <Input id="code" name="code" value={formData.code} onChange={handleInputChange} className="mt-1" />
          </div>

          <div>
            <Label htmlFor="type" className="text-sm font-medium">
              Type <span className="text-red">*</span>
            </Label>
            <Select value={formData.type} onValueChange={(value) => handleSelectChange("type", value)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="% off">% off</SelectItem>
                <SelectItem value="$ off">$ off</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="discountAmount" className="text-sm font-medium">
              Discount amount <span className="text-red">*</span>
            </Label>
            <Input
              id="discountAmount"
              name="discountAmount"
              value={formData.discountAmount}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="usageLimit" className="text-sm font-medium">
              Usage limit <span className="text-red">*</span>
            </Label>
            <Input
              id="usageLimit"
              name="usageLimit"
              value={formData.usageLimit}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="usageLimitSecond" className="text-sm font-medium">
              Usage limit <span className="text-red">*</span>
            </Label>
            <Input
              id="usageLimitSecond"
              name="usageLimitSecond"
              value={formData.usageLimitSecond}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="status" className="text-sm font-medium">
              Status <span className="text-red">*</span>
            </Label>
            <Select value={formData.status} onValueChange={(value) => handleSelectChange("status", value)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">active</SelectItem>
                <SelectItem value="inactive">inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="startDate" className="text-sm font-medium">
              Start date <span className="text-red">*</span>
            </Label>
            <Input
              id="startDate"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="endDate" className="text-sm font-medium">
              End date <span className="text-red">*</span>
            </Label>
            <Input
              id="endDate"
              name="endDate"
              type="date"
              value={formData.endDate}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={() => {}} className="flex-1 bg-primaryGreen hover:bg-primaryGreen/90 text-white">
              Update Promos
            </Button>
            <Button onClick={handleClose} variant="outline" className="flex-1 bg-transparent">
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
