"use client"

import { useState } from "react"
import Image from "next/image"
import { Stepper } from "@/app/common/stepper/onBoardAdminSteps"
import { StepOne } from "@/app/common/forms/onBoardAdminStep1"
import { StepTwo } from "@/app/common/forms/onBoardAdminStep2"
import { StepThree } from "@/app/common/forms/onBoardAdminStep3"
import Logo from "@/public/jani_logo.svg";

interface FormData {
  storeName: string
  storeEmail: string
  phone: string
  businessCategory: string
  storeAddress: string
  storeDescription: string
}

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<FormData>({
    storeName: "",
    storeEmail: "",
    phone: "",
    businessCategory: "",
    storeAddress: "",
    storeDescription: "",
  })

  const handleUpdateFormData = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = () => {
    console.log("Onboarding completed with data:", formData)
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="flex items-center justify-center">
              <Image src={Logo} alt="jani_logo" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome to Your Store</h1>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600 text-sm mt-2">Let&apos;s set up your store in just a few steps</p>
        </div>

        {/* Stepper */}
        <Stepper currentStep={currentStep} totalSteps={3} />

        {/* Step Content */}
        <div className="bg-white rounded-lg p-8 border border-gray-200">
          {currentStep === 0 && (
            <StepOne formData={formData} onUpdateFormData={handleUpdateFormData} onNext={handleNext} />
          )}
          {currentStep === 1 && (
            <StepTwo
              formData={formData}
              onUpdateFormData={handleUpdateFormData}
              onBack={handleBack}
              onNext={handleNext}
            />
          )}
          {currentStep === 2 && (
            <StepThree
              formData={formData}
              onUpdateFormData={handleUpdateFormData}
              onBack={handleBack}
              onComplete={handleComplete}
            />
          )}
        </div>
      </div>
    </div>
  )
}
