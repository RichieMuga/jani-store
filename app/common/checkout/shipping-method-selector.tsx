"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import AddressCard from "./address-card"
import PickupCard from "./pickup-card"
import AddAddressForm from "./add-address-form"

export interface Address {
  id: string
  phoneNumber: string
  city: string
  region: string
  houseNumber: string
  additionalInformation: string
  isDefault?: boolean
}

export interface PickupStation {
  id: string
  stationName: string
  address: string
  city: string
  region: string
  stationCode: string
  operatingHours: string
  notes?: string
  phoneNumber?: string
  email?: string
}

interface ShippingMethodSelectorProps {
  onSelectShippingMethod?: (method: "home-delivery" | "pickup-station") => void
  onSelectAddress?: (addressId: string) => void
  onSelectPickupStation?: (stationId: string) => void
}

export default function ShippingMethodSelector({
  onSelectShippingMethod,
  onSelectAddress,
  onSelectPickupStation,
}: ShippingMethodSelectorProps) {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [pickupStations, setPickupStations] = useState<PickupStation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const defaultMethod = addresses.length === 0 ? "pickup-station" : "home-delivery"
  const [shippingMethod, setShippingMethod] = useState<"home-delivery" | "pickup-station">(defaultMethod)
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null)
  const [showAddressForm, setShowAddressForm] = useState(false)

  // Use refs to track if data has been fetched
  const addressesFetched = useRef(false)
  const pickupStationsFetched = useRef(false)

  // Fetch shipping addresses - only once on mount
  useEffect(() => {
    if (addressesFetched.current) return

    const fetchAddresses = async () => {
      try {
        const response = await fetch("/api/shipping-addresses")
        if (!response.ok) throw new Error("Failed to fetch shipping addresses")
        const result = await response.json()
        setAddresses(result.data || [])
        addressesFetched.current = true

        // Auto-select if only one address
        if (result.data?.length === 1) {
          setSelectedAddressId(result.data[0].id)
        }
      } catch (err) {
        console.error("Error fetching addresses:", err)
        setError("Failed to load shipping addresses")
      }
    }

    fetchAddresses()
  }, []) // Empty dependency array - only run once

  // Fetch pickup stations - only once on mount
  useEffect(() => {
    if (pickupStationsFetched.current) return

    const fetchPickupStations = async () => {
      try {
        const response = await fetch("/api/pickup-stations")
        if (!response.ok) throw new Error("Failed to fetch pickup stations")
        const result = await response.json()
        setPickupStations(result.data || [])
        pickupStationsFetched.current = true

        // Auto-select if only one station
        if (result.data?.length === 1) {
          setSelectedStationId(result.data[0].id)
        }
      } catch (err) {
        console.error("Error fetching pickup stations:", err)
        setError("Failed to load pickup stations")
      } finally {
        setLoading(false)
      }
    }

    fetchPickupStations()
  }, []) // Empty dependency array - only run once

  // Update default method when addresses load
  useEffect(() => {
    if (!loading && addresses.length === 0 && shippingMethod === "home-delivery") {
      setShippingMethod("pickup-station")
    }
  }, [loading, addresses.length, shippingMethod])

  // Call callback when selections change - separate from data fetching
  useEffect(() => {
    if (selectedAddressId) {
      onSelectAddress?.(selectedAddressId)
    }
  }, [selectedAddressId, onSelectAddress])

  useEffect(() => {
    if (selectedStationId) {
      onSelectPickupStation?.(selectedStationId)
    }
  }, [selectedStationId, onSelectPickupStation])

  const handleMethodChange = (newMethod: "home-delivery" | "pickup-station") => {
    setShippingMethod(newMethod)
    setSelectedAddressId(null)
    setSelectedStationId(null)
    onSelectShippingMethod?.(newMethod)
  }

  const handleAddressSelect = (addressId: string) => {
    setSelectedAddressId(addressId)
  }

  const handleStationSelect = (stationId: string) => {
    setSelectedStationId(stationId)
  }

  const handleAddNewAddress = (newAddress: any) => {
    setShowAddressForm(false)
    setAddresses((prev) => [...prev, newAddress])
    setSelectedAddressId(newAddress.id)
  }

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryGreen mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading shipping options...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-6">
        <Card className="p-6 bg-red-50 border-red-200">
          <p className="text-red-800 font-semibold">Error</p>
          <p className="text-red-700 text-sm mt-2">{error}</p>
        </Card>
      </div>
    )
  }

  // TODO: Calculate actual shipping prices from backend
  // Using dummy values for now
  const getShippingPrice = () => {
    if (shippingMethod === "home-delivery" && selectedAddressId) {
      return { amount: 500, currency: "KES", estimatedDays: 2 }
    } else if (shippingMethod === "pickup-station" && selectedStationId) {
      return { amount: 300, currency: "KES", estimatedDays: 1 }
    }
    return null
  }

  const shippingPrice = getShippingPrice()

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-bold text-primaryGreen">Shipping Method</h2>
          <p className="text-sm md:text-base text-muted-foreground">Choose how you&apos;d like to receive your order</p>
        </div>

        {/* Main Shipping Method Selection */}
        <Card className="p-4 md:p-6">
          <RadioGroup value={shippingMethod} onValueChange={handleMethodChange}>
            <div className="space-y-4">
              {/* Home Delivery Option */}
              <div className="flex items-start space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                <RadioGroupItem value="home-delivery" id="home-delivery" className="mt-1 text-primaryGreen" />
                <Label htmlFor="home-delivery" className="flex-1 cursor-pointer">
                  <div className="font-semibold text-base">Home Delivery</div>
                  <div className="text-sm text-muted-foreground mt-1">Delivered to your preferred address</div>
                </Label>
              </div>

              {/* Pickup Station Option */}
              <div className="flex items-start space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                <RadioGroupItem
                  value="pickup-station"
                  id="pickup-station"
                  className="mt-1 border-primaryGreen text-primaryGreen data-[state=checked]:bg-primaryGreen/20 data-[state=checked]:border-primaryGreen data-[state=checked]:text-primaryGreen"
                />
                <Label htmlFor="pickup-station" className="flex-1 cursor-pointer">
                  <div className="font-semibold text-base">Pickup Station</div>
                  <div className="text-sm text-muted-foreground mt-1">Pick up at your nearest location</div>
                </Label>
              </div>
            </div>
          </RadioGroup>
        </Card>

        {/* Conditional Rendering Based on Selected Method */}
        <div className="space-y-4">
          {shippingMethod === "home-delivery" ? (
            <>
              <h3 className="text-lg md:text-xl font-semibold text-foreground">Select Delivery Address</h3>

              {addresses.length === 0 ? (
                <Card className="p-6">
                  <div className="text-center space-y-4">
                    <p className="text-muted-foreground">No shipping addresses yet</p>
                    {!showAddressForm ? (
                      <Button
                        onClick={() => setShowAddressForm(true)}
                        variant="default"
                        className="bg-primaryGreen hover:bg-primaryGreen/90"
                      >
                        Add Shipping Address
                      </Button>
                    ) : (
                      <AddAddressForm onSubmit={handleAddNewAddress} onCancel={() => setShowAddressForm(false)} />
                    )}
                  </div>
                </Card>
              ) : (
                <div className="space-y-3">
                  <RadioGroup value={selectedAddressId || ""} onValueChange={handleAddressSelect}>
                    <div className="space-y-3">
                      {addresses.map((address) => (
                        <AddressCard
                          key={address.id}
                          address={address}
                          selected={selectedAddressId === address.id}
                          onSelect={() => handleAddressSelect(address.id)}
                        />
                      ))}
                    </div>
                  </RadioGroup>

                  <Card className="p-4 md:p-6 border-dashed">
                    {!showAddressForm ? (
                      <Button onClick={() => setShowAddressForm(true)} variant="outline" className="w-full">
                        + Add New Address
                      </Button>
                    ) : (
                      <AddAddressForm onSubmit={handleAddNewAddress} onCancel={() => setShowAddressForm(false)} />
                    )}
                  </Card>
                </div>
              )}

              {selectedAddressId && shippingPrice && (
                <Card className="p-4 md:p-6 bg-primaryGreen/10 border-primaryGreen/30">
                  <h4 className="font-semibold mb-3 text-foreground">Delivery Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping Fee:</span>
                      <span className="font-semibold">
                        {shippingPrice.currency} {shippingPrice.amount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Estimated Delivery:</span>
                      <span className="font-semibold">{shippingPrice.estimatedDays} days</span>
                    </div>
                  </div>
                </Card>
              )}
            </>
          ) : (
            <>
              <h3 className="text-lg md:text-xl font-semibold text-foreground">Select Pickup Station</h3>

              {pickupStations.length === 0 ? (
                <Card className="p-6">
                  <div className="text-center space-y-4">
                    <p className="text-muted-foreground">No pickup stations available at the moment</p>
                  </div>
                </Card>
              ) : (
                <div className="space-y-3">
                  <RadioGroup value={selectedStationId || ""} onValueChange={handleStationSelect}>
                    <div className="space-y-3">
                      {pickupStations.map((station) => (
                        <PickupCard
                          key={station.id}
                          station={station}
                          selected={selectedStationId === station.id}
                          onSelect={() => handleStationSelect(station.id)}
                        />
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              )}

              {selectedStationId && shippingPrice && (
                <Card className="p-4 md:p-6 bg-accent/50">
                  <h4 className="font-semibold mb-3 text-foreground">Pickup Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service Fee:</span>
                      <span className="font-semibold">
                        {shippingPrice.currency} {shippingPrice.amount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ready for Pickup:</span>
                      <span className="font-semibold">{shippingPrice.estimatedDays} days</span>
                    </div>
                    {(() => {
                      const selected = pickupStations.find((s) => s.id === selectedStationId)
                      return selected ? (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Operating Hours:</span>
                          <span className="font-semibold">{selected.operatingHours}</span>
                        </div>
                      ) : null
                    })()}
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
