"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Address } from "./shipping-method-selector"

interface AddAddressFormProps {
  onSubmit: (address: Address) => void
  onCancel: () => void
}

export default function AddAddressForm({ onSubmit, onCancel }: AddAddressFormProps) {
  const [formData, setFormData] = useState({
    phoneNumber: "",
    city: "",
    region: "",
    houseNumber: "",
    additionalInformation: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required"
    } else if (!/^\+?[0-9]{10,15}$/.test(formData.phoneNumber.trim())) {
      newErrors.phoneNumber = "Please enter a valid phone number"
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Clear any previous API errors
    setApiError(null)

    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/shipping-addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: formData.phoneNumber.trim(),
          city: formData.city.trim(),
          region: formData.region.trim(),
          houseNumber: formData.houseNumber.trim(),
          additionalInformation: formData.additionalInformation.trim() || undefined,
        }),
        cache: "no-store",
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Failed to create shipping address")
      }

      const result = await response.json()
      
      // Pass the created address back to parent component
      onSubmit(result.data)

      // Reset form after successful submission
      setFormData({
        phoneNumber: "",
        city: "",
        region: "",
        houseNumber: "",
        additionalInformation: "",
      })
    } catch (error) {
      console.error("Error creating shipping address:", error)
      setApiError(error instanceof Error ? error.message : "Failed to create shipping address. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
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
    // Clear API error when user makes changes
    if (apiError) {
      setApiError(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* API Error Message */}
      {apiError && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200">
          <p className="text-sm text-red-800">{apiError}</p>
        </div>
      )}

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
            disabled={isSubmitting}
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
            disabled={isSubmitting}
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
            placeholder="Nairobi County"
            value={formData.region}
            onChange={handleInputChange}
            className={errors.region ? "border-destructive" : ""}
            disabled={isSubmitting}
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
            placeholder="123"
            value={formData.houseNumber}
            onChange={handleInputChange}
            className={errors.houseNumber ? "border-destructive" : ""}
            disabled={isSubmitting}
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
            placeholder="e.g., Apartment 4B, Gate A"
            value={formData.additionalInformation}
            onChange={handleInputChange}
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 justify-end pt-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button 
          type="button"
          variant="default"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="min-w-[120px]"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
              Saving...
            </span>
          ) : (
            "Add Address"
          )}
        </Button>
      </div>
    </div>
  )
}
