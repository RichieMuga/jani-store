"use client"

import { FormField } from "@/app/common/forms/form-field"

interface StepOneProps {
  formData: {
    storeName: string
    storeEmail: string
    phone: string
    businessCategory: string
  }
  onUpdateFormData: (field: keyof StepOneProps['formData'], value: string) => void
  onNext: () => void
}

export function StepOne({ formData, onUpdateFormData, onNext }: StepOneProps) {
  const businessCategoryOptions = [
    { value: "Retail", label: "Retail" },
    { value: "Wholesale", label: "Wholesale" },
    { value: "Services", label: "Services" },
    { value: "Digital", label: "Digital" },
    { value: "Other", label: "Other" },
  ]

  const isFormValid = formData.storeName && formData.storeEmail && formData.phone && formData.businessCategory

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Basic Information</h2>
        <p className="text-gray-600 text-sm mt-2">Tell us about your store</p>
      </div>

      <div className="space-y-6">
        <FormField
          label="Store name"
          value={formData.storeName}
          onChange={(value) => onUpdateFormData("storeName", value)}
          placeholder="eg. Jane's jeans"
          isActive={true}
        />

        <FormField
          label="Store email"
          value={formData.storeEmail}
          onChange={(value) => onUpdateFormData("storeEmail", value)}
          placeholder="eg. test@example.com"
          isActive={true}
        />

        <FormField
          label="Phone"
          value={formData.phone}
          onChange={(value) => onUpdateFormData("phone", value)}
          placeholder="+254 700 000 000"
          isActive={true}
        />

        <FormField
          label="Business Category"
          value={formData.businessCategory}
          onChange={(value) => onUpdateFormData("businessCategory", value)}
          type="select"
          options={businessCategoryOptions}
          placeholder="Select a category"
          isActive={true}
        />
      </div>

      <div className="flex justify-end pt-6 border-t border-gray-200">
        <button
          onClick={onNext}
          disabled={!isFormValid}
          className="px-6 py-2 bg-primaryGreen text-white rounded-lg font-medium hover:bg-primaryGreen/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  )
}
