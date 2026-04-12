"use client"
import { FormField } from "@/app/common/forms/form-field"
import { FormData } from "@/app/types/onboarding-types"

interface StepTwoProps {
  formData: Pick<FormData, "storeEmail" | "contactInfo" | "location">
  onUpdateFormData: (field: keyof FormData, value: string) => void
  onBack: () => void
  onNext: () => void
}

export function StepTwo({ formData, onUpdateFormData, onBack, onNext }: StepTwoProps) {
  // At least one contact method required
  const isFormValid = formData.location

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Contact & Location</h2>
        <p className="text-gray-600 text-sm mt-2">How can customers reach you?</p>
      </div>

      <div className="space-y-6">
        <FormField
          label="Store Email"
          value={formData.storeEmail}
          onChange={(value) => onUpdateFormData("storeEmail", value)}
          placeholder="eg. store@example.com"
          isActive={true}
        />
        <FormField
          label="Phone Number"
          value={formData.contactInfo}
          onChange={(value) => onUpdateFormData("contactInfo", value)}
          placeholder="+254 700 000 000"
          isActive={true}
        />
        <FormField
          label="Store Address"
          value={formData.location}
          onChange={(value) => onUpdateFormData("location", value)}
          placeholder="eg. 123 Main Street, Nairobi"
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
