"use client"
import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Stepper } from "@/app/common/stepper/onBoardAdminSteps"
import { StepOne } from "@/app/common/forms/onBoardAdminStep1"
import { StepTwo } from "@/app/common/forms/onBoardAdminStep2"
import { StepThree } from "@/app/common/forms/onBoardAdminStep3"
import { BUSINESS_CATEGORIES, FormData } from "@/app/types/onboarding-types"
import Logo from "@/public/jani_logo.svg"

export default function OnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState<FormData>({
    storeName:        "",
    storeEmail:       "",
    contactInfo:      "",
    location:         "",
    businessCategory: "GENERAL" as FormData["businessCategory"],
    description:      "",
    isAgeRestricted:  false,
  })

  const handleUpdateFormData = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleNext = () => {
    if (currentStep < 2) setCurrentStep(currentStep + 1)
  }

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1)
  }

  const handleComplete = async () => {
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName:        formData.storeName,
          storeEmail:       formData.storeEmail       || null,
          contactInfo:      formData.contactInfo       || null,
          location:         formData.location          || null,
          businessCategory: formData.businessCategory  || "GENERAL",
          description:      formData.description       || null,
          isAgeRestricted:  formData.isAgeRestricted,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to create store. Please try again.")
        return
      }

      router.push("/seller/dashboard")
    } catch {
      setError("Something went wrong. Please check your connection and try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Image src={Logo} alt="jani_logo" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome to Your Store</h1>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600 text-sm mt-2">
            Let&apos;s set up your store in just a few steps
          </p>
        </div>

        {/* Stepper */}
        <Stepper currentStep={currentStep} totalSteps={3} />

        {/* Error banner */}
        {error && (
          <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Step Content */}
        <div className="bg-white rounded-lg p-8 border border-gray-200">

          {/* Step 1 — Store identity: storeName + businessCategory */}
          {currentStep === 0 && (
            <StepOne
              formData={formData}
              categories={BUSINESS_CATEGORIES}
              onUpdateFormData={handleUpdateFormData}
              onNext={handleNext}
            />
          )}

          {/* Step 2 — Contact details: storeEmail + contactInfo + location */}
          {currentStep === 1 && (
            <StepTwo
              formData={formData}
              onUpdateFormData={handleUpdateFormData}
              onBack={handleBack}
              onNext={handleNext}
            />
          )}

          {/* Step 3 — Description + age restriction checkbox + submit */}
          {currentStep === 2 && (
            <StepThree
              formData={formData}
              onUpdateFormData={handleUpdateFormData}
              onBack={handleBack}
              onComplete={handleComplete}
              isSubmitting={isSubmitting}
            />
          )}

        </div>
      </div>
    </div>
  )
}
