"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Address } from "./shipping-method-selector"

interface AddAddressFormProps {
  onSubmit: (address: Omit<Address, "id">) => void
  onCancel: () => void
}

export default function AddAddressForm({ onSubmit, onCancel }: AddAddressFormProps) {
  const [formData, setFormData] = useState({
    phoneNumber: "",
    city: "",
    region: "",
    houseNumber: "",
    additionalInformation: "",
    shippingPrice: {
      amount: 500,
      currency: "KES",
      estimatedDays: 2,
    },
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required"
    }
    if (!formData.city.trim()) {
      newErrors.city = "City is required"
    }
    if (!formData.region.trim()) {
      newErrors.region = "Region is required"
    }
    if (!formData.houseNumber.trim()) {
      newErrors.houseNumber = "House number/address is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    onSubmit(formData)
    // Reset form after submission
    setFormData({
      phoneNumber: "",
      city: "",
      region: "",
      houseNumber: "",
      additionalInformation: "",
      shippingPrice: {
        amount: 500,
        currency: "KES",
        estimatedDays: 2,
      },
    })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Phone Number */}
        <div className="space-y-2">
          <Label htmlFor="phoneNumber" className="text-sm font-medium">
            Phone Number *
          </Label>
          <Input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            placeholder="+254712345678"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            className={errors.phoneNumber ? "border-destructive" : ""}
          />
          {errors.phoneNumber && <p className="text-xs text-destructive">{errors.phoneNumber}</p>}
        </div>

        {/* City */}
        <div className="space-y-2">
          <Label htmlFor="city" className="text-sm font-medium">
            City *
          </Label>
          <Input
            id="city"
            name="city"
            placeholder="Nairobi"
            value={formData.city}
            onChange={handleInputChange}
            className={errors.city ? "border-destructive" : ""}
          />
          {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
        </div>

        {/* Region */}
        <div className="space-y-2">
          <Label htmlFor="region" className="text-sm font-medium">
            Region *
          </Label>
          <Input
            id="region"
            name="region"
            placeholder="Westlands"
            value={formData.region}
            onChange={handleInputChange}
            className={errors.region ? "border-destructive" : ""}
          />
          {errors.region && <p className="text-xs text-destructive">{errors.region}</p>}
        </div>

        {/* House Number */}
        <div className="space-y-2">
          <Label htmlFor="houseNumber" className="text-sm font-medium">
            House Number / Address *
          </Label>
          <Input
            id="houseNumber"
            name="houseNumber"
            placeholder="123 Main Street"
            value={formData.houseNumber}
            onChange={handleInputChange}
            className={errors.houseNumber ? "border-destructive" : ""}
          />
          {errors.houseNumber && <p className="text-xs text-destructive">{errors.houseNumber}</p>}
        </div>

        {/* Additional Information - Full Width */}
        <div className="sm:col-span-2 space-y-2">
          <Label htmlFor="additionalInformation" className="text-sm font-medium">
            Additional Information (Optional)
          </Label>
          <Input
            id="additionalInformation"
            name="additionalInformation"
            placeholder="e.g., Apartment 5B, Near the market"
            value={formData.additionalInformation}
            onChange={handleInputChange}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 justify-end pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="default">
          Add Address
        </Button>
      </div>
    </form>
  )
}

