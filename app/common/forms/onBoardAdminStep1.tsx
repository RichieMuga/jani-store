"use client"
import { FormField } from "@/app/common/forms/form-field"
import { BUSINESS_CATEGORIES, BusinessCategory, FormData } from "@/app/types/onboarding-types"

interface StepOneProps {
  formData: Pick<FormData, "storeName" | "businessCategory">
  categories: typeof BUSINESS_CATEGORIES
  onUpdateFormData: (field: keyof FormData, value: string) => void
  onNext: () => void
}

export function StepOne({ formData, categories, onUpdateFormData, onNext }: StepOneProps) {
  const isFormValid = formData.storeName && formData.businessCategory

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Basic Information</h2>
        <p className="text-gray-600 text-sm mt-2">Tell us about your store</p>
      </div>

      <div className="space-y-6">
        <FormField
          label="Store Name"
          value={formData.storeName}
          onChange={(value) => onUpdateFormData("storeName", value)}
          placeholder="eg. Jane's Jeans"
          isActive={true}
        />
        <FormField
          label="Business Category"
          value={formData.businessCategory}
          onChange={(value) => onUpdateFormData("businessCategory", value)}
          type="select"
          options={categories.map((c) => ({ value: c.value, label: c.label }))}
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
