"use client"

import { useState } from "react"
import ShippingMethodSelector from "@/app/common/checkout/shipping-method-selector"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChevronRight } from "lucide-react"

interface CheckoutPageProps {
  params: {
    cartId: string
  }
}

export default function CheckoutPage({ params }: CheckoutPageProps) {
  const { cartId } = params

  const [currentStep, setCurrentStep] = useState<"shipping" | "payment" | "confirmation">("shipping")
  const [selectedShippingMethod, setSelectedShippingMethod] = useState<"home-delivery" | "pickup-station" | null>(null)
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null)
  const [shippingCost, setShippingCost] = useState<number | null>(null)

  // Fetch addresses and stations from your API
  // const [addresses, setAddresses] = useState([])
  // const [stations, setStations] = useState([])

  const handleShippingMethodSelect = (method: "home-delivery" | "pickup-station") => {
    setSelectedShippingMethod(method)
    setShippingCost(null)
    console.log("[v0] Shipping method selected:", method)
  }

  const handleAddressSelect = (addressId: string) => {
    setSelectedAddressId(addressId)
    setShippingCost(500) // Replace with actual cost from address data
    console.log("[v0] Address selected:", addressId)
  }

  const handleStationSelect = (stationId: string) => {
    setSelectedStationId(stationId)
    setShippingCost(300) // Replace with actual cost from station data
    console.log("[v0] Station selected:", stationId)
  }

  const handleProceedToPayment = () => {
    if (!selectedShippingMethod) {
      alert("Please select a shipping method")
      return
    }

    if (selectedShippingMethod === "home-delivery" && !selectedAddressId) {
      alert("Please select a delivery address")
      return
    }

    if (selectedShippingMethod === "pickup-station" && !selectedStationId) {
      alert("Please select a pickup station")
      return
    }

    // Save shipping selection to API/state and proceed
    console.log("[v0] Proceeding with shipping selection:", {
      cartId,
      shippingMethod: selectedShippingMethod,
      addressId: selectedAddressId,
      stationId: selectedStationId,
      shippingCost,
    })

    setCurrentStep("payment")
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Checkout Header */}
      <div className="bg-white border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primaryGreen">Checkout</h1>
              <p className="text-sm text-muted-foreground mt-1">Cart: {cartId}</p>
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center gap-2 text-sm">
              <span
                className={`px-3 py-1 rounded-full ${currentStep === "shipping" ? "bg-primaryGreen text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                1. Shipping
              </span>
              <ChevronRight size={16} className="text-muted-foreground" />
              <span
                className={`px-3 py-1 rounded-full ${currentStep === "payment" ? "bg-primaryGreen text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                2. Payment
              </span>
              <ChevronRight size={16} className="text-muted-foreground" />
              <span
                className={`px-3 py-1 rounded-full ${currentStep === "confirmation" ? "bg-primaryGreen text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                3. Confirm
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {currentStep === "shipping" && (
              <ShippingMethodSelector
                onSelectShippingMethod={handleShippingMethodSelect}
                onSelectAddress={handleAddressSelect}
                onSelectPickupStation={handleStationSelect}
              />
            )}

            {currentStep === "payment" && (
              <Card className="p-6 md:p-8">
                <div className="text-center space-y-4">
                  <h2 className="text-2xl font-bold">Payment</h2>
                  <p className="text-muted-foreground">Payment integration coming soon...</p>
                  <Button onClick={() => setCurrentStep("confirmation")} className="mt-4">
                    Continue to Confirmation
                  </Button>
                </div>
              </Card>
            )}

            {currentStep === "confirmation" && (
              <Card className="p-6 md:p-8">
                <div className="text-center space-y-4">
                  <h2 className="text-2xl font-bold">Order Confirmation</h2>
                  <p className="text-muted-foreground">Your order has been placed successfully!</p>
                </div>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar - Only show after shipping is selected */}
          {shippingCost !== null && (
            <div className="lg:col-span-1">
              <Card className="p-4 sm:p-6 sticky top-24 space-y-6">
                <div>
                  <h3 className="font-semibold text-primaryGreen mb-4">Order Summary</h3>

                  {/* Order Items */}
                  <div className="space-y-3 pb-4 border-b border-border">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">KES 10,000</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium">KES {shippingCost}</span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex justify-between items-center pt-4">
                    <span className="font-semibold text-primaryGreen">Total</span>
                    <span className="text-lg sm:text-xl font-bold text-primaryGreen">KES {10000 + shippingCost}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 sm:space-y-3">
                  {currentStep === "shipping" && (
                    <Button onClick={handleProceedToPayment} className="w-full bg-primaryGreen" size="lg">
                      Continue to Payment
                    </Button>
                  )}

                  {currentStep === "payment" && (
                    <>
                      <Button onClick={() => setCurrentStep("payment")} className="w-full" size="lg">
                        Complete Payment
                      </Button>
                      <Button onClick={() => setCurrentStep("shipping")} variant="outline" className="w-full">
                        Back to Shipping
                      </Button>
                    </>
                  )}

                  {currentStep === "confirmation" && (
                    <Button className="w-full" size="lg" disabled>
                      Order Confirmed
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

