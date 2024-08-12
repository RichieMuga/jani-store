/* eslint-disable react/no-unescaped-entities */
import Step from "@/app/components/stepper/step"

interface OrderTrackingProps {
  currentStep: number;
}

export default function OrderTracking({ currentStep }: OrderTrackingProps) {
  const steps = [
    { title: "Order Placed", description: "Your order has been placed and is currently being prepared for shipment." },
    { title: "Shipped", description: "Your order has been picked up by our shipping partner and is now scheduled for its upcoming journey to you." },
    { title: "In Transit", description: "Your package has been scanned into the shipping network and is now on the move!" },
    { title: "Delivered", description: "Hooray, your order has been successfully delivered! We hope you&apos;re thrilled with your purchase." }
  ];

  return (
    <ol className="space-y-8">
      {steps.map((step, index) => (
        <Step
          key={index}
          number={index + 1}
          title={step.title}
          description={step.description}
          isActive={currentStep === index + 1}
          isCompleted={currentStep > index + 1}
          isLast={index === steps.length - 1}
          style={{ animationDelay: `${index * 0.1}s` }}
        />
      ))}
    </ol>
  );
}
