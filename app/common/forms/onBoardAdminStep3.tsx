"use client"

import { FormField } from "@/app/common/forms/form-field"

interface StepThreeProps {
  formData: {
    storeDescription: string
  }
  onUpdateFormData: (field: keyof StepThreeProps['formData'], value: string) => void
  onBack: () => void
  onComplete: () => void
}

export function StepThree({ formData, onUpdateFormData, onBack, onComplete }: StepThreeProps) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Tell Your Story</h2>
        <p className="text-gray-600 text-sm mt-2">Help customers know what makes your store special</p>
      </div>

      <div className="space-y-6">
        <FormField
          label="Store Description"
          value={formData.storeDescription}
          onChange={(value) => onUpdateFormData("storeDescription", value)}
          type="textarea"
          placeholder="Describe your store, what you sell and what makes you unique"
          rows={6}
          isActive={true}
        />
        <p className="text-xs text-gray-500">This will be displayed on your store&apos;s about page</p>
      </div>

      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button
          onClick={onBack}
          className="px-6 py-2 border border-primaryGreen text-primaryGreen rounded-lg font-medium hover:bg-primaryGreen/5 transition-colors"
        >
          Back
        </button>
        <button
          onClick={onComplete}
          className="px-6 py-2 bg-primaryGreen text-white rounded-lg font-medium hover:bg-primaryGreen/90 transition-colors"
        >
          Complete setup
        </button>
      </div>
    </div>
  )
}
