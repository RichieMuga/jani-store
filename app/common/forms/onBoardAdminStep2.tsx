"use client"

import { FormField } from "@/app/common/forms/form-field"

interface StepTwoProps {
  formData: {
    storeAddress: string
  }
  onUpdateFormData: (field: keyof StepTwoProps['formData'], value: string) => void
  onBack: () => void
  onNext: () => void
}

export function StepTwo({ formData, onUpdateFormData, onBack, onNext }: StepTwoProps) {
  const isFormValid = formData.storeAddress

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Location</h2>
        <p className="text-gray-600 text-sm mt-2">Configure your regional settings</p>
      </div>

      <div className="space-y-6">
        <FormField
          label="Store Address"
          value={formData.storeAddress}
          onChange={(value) => onUpdateFormData("storeAddress", value)}
          placeholder="eg. 123, Main Street, Nairobi"
          isActive={true}
        />
      </div>

      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button
          onClick={onBack}
          className="px-6 py-2 border border-primaryGreen text-primaryGreen rounded-lg font-medium hover:bg-primaryGreen/5 transition-colors"
        >
          Back
        </button>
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
