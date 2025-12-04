"use client"

import { Card } from "@/components/ui/card"
import { RadioGroupItem } from "@/components/ui/radio-group"
import { MapPin, Phone } from "lucide-react"

export interface Address {
  id: string
  phoneNumber: string
  city: string
  region: string
  houseNumber: string
  additionalInformation: string
  isDefault?: boolean
}

interface AddressCardProps {
  address: Address
  selected: boolean
  onSelect: () => void
}

export default function AddressCard({ address, selected, onSelect }: AddressCardProps) {
  // TODO: Fetch actual shipping price from backend based on address
  // For now using dummy values
  const shippingPrice = {
    amount: 500,
    currency: "KES",
    estimatedDays: 2
  }

  return (
    <Card
      className={`p-4 md:p-6 cursor-pointer transition-all ${
        selected
          ? "border-primaryGreen bg-primaryGreen/5 shadow-md"
          : "border-border hover:border-primaryGreen/50 hover:bg-muted/30"
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start gap-3">
        <RadioGroupItem value={address.id} id={address.id} className="mt-1" />
        <div className="flex-1 space-y-3">
          {/* Address Details */}
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-base md:text-lg text-foreground">
                {address.houseNumber}
              </h4>
              {address.isDefault && (
                <span className="text-xs bg-primaryGreen/10 text-primaryGreen px-2 py-0.5 rounded-full">
                  Default
                </span>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="text-muted-foreground">
              <p>{address.region}</p>
              <p>{address.city}</p>
              {address.additionalInformation && (
                <p className="text-xs mt-1">{address.additionalInformation}</p>
              )}
            </div>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground">{address.phoneNumber}</span>
          </div>

          {/* Pricing Info */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-border">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Shipping Fee:</span>
              <span className="font-semibold text-sm md:text-base text-foreground">
                {shippingPrice.currency} {shippingPrice.amount}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Delivery:</span>
              <span className="font-semibold text-sm md:text-base text-foreground">
                {shippingPrice.estimatedDays} {shippingPrice.estimatedDays === 1 ? "day" : "days"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
