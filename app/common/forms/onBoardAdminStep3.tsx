"use client";
import { FormField } from "@/app/common/forms/form-field";
import { OnboardingFormData } from "@/app/types/onboarding-types";

interface StepThreeProps {
  formData: OnboardingFormData;
  onUpdateFormData: (
    field: keyof OnboardingFormData,
    value: string | boolean,
  ) => void;
  onBack: () => void;
  onComplete: () => void;
  isSubmitting: boolean;
}

export function StepThree({
  formData,
  onUpdateFormData,
  onBack,
  onComplete,
  isSubmitting,
}: StepThreeProps) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Tell Your Story</h2>
        <p className="text-gray-600 text-sm mt-2">
          Help customers know what makes your store special
        </p>
      </div>

      <div className="space-y-6">
        <FormField
          label="Store Description"
          value={formData.description}
          onChange={(value) => onUpdateFormData("description", value)}
          type="textarea"
          placeholder="Describe your store, what you sell and what makes you unique"
          rows={5}
          isActive={true}
        />
        <p className="text-xs text-gray-500">
          This will be displayed on your store&apos;s about page
        </p>

        {/* Age restriction toggle */}
        <label className="flex items-start gap-3 cursor-pointer group">
          <div className="relative mt-0.5">
            <input
              type="checkbox"
              checked={formData.isAgeRestricted}
              onChange={(e) =>
                onUpdateFormData("isAgeRestricted", e.target.checked)
              }
              className="sr-only peer"
            />
            <div className="w-5 h-5 border-2 border-gray-300 rounded peer-checked:bg-primaryGreen peer-checked:border-primaryGreen transition-colors flex items-center justify-center">
              {formData.isAgeRestricted && (
                <svg
                  className="w-3 h-3 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900 group-hover:text-primaryGreen transition-colors">
              My store sells age-restricted products
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              e.g. alcohol, adult items, tobacco. Buyers will be required to
              verify their age.
            </p>
          </div>
        </label>
      </div>

      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button
          onClick={onBack}
          disabled={isSubmitting}
          className="px-6 py-2 border border-primaryGreen text-primaryGreen rounded-lg font-medium hover:bg-primaryGreen/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Back
        </button>
        <button
          onClick={onComplete}
          disabled={isSubmitting}
          className="px-6 py-2 bg-primaryGreen text-white rounded-lg font-medium hover:bg-primaryGreen/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? "Setting up..." : "Complete Setup"}
        </button>
      </div>
    </div>
  );
}
