"use client"

interface StepperProps {
  currentStep: number
  totalSteps: number
}

export function Stepper({ currentStep, totalSteps }: StepperProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: totalSteps }).map((_, index) => (
        <div key={index} className="flex items-center gap-2">
          {index < currentStep ? (
            // Completed step
            <div className="w-4 h-4 rounded-full bg-primaryGreen"></div>
          ) : index === currentStep ? (
            // Current step
            <div className="w-4 h-4 rounded-full bg-primaryGreen"></div>
          ) : (
            // Upcoming step
            <div className="w-4 h-4 rounded-full bg-gray-300"></div>
          )}

          {index < totalSteps - 1 && (
            <div className={`h-1 w-8 ${index < currentStep ? "bg-primaryGreen" : "bg-gray-300"}`}></div>
          )}
        </div>
      ))}
    </div>
  )
}
