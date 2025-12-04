"use client"

import { Card } from "@/components/ui/card"
import { RadioGroupItem } from "@/components/ui/radio-group"
import { MapPin, Clock, Info } from "lucide-react"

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

interface PickupCardProps {
  station: PickupStation
  selected: boolean
  onSelect: () => void
}

export default function PickupCard({ station, selected, onSelect }: PickupCardProps) {
  // TODO: Fetch actual shipping price from backend based on pickup station
  // For now using dummy values
  const shippingPrice = {
    amount: 300,
    currency: "KES",
    estimatedDays: 1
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
        <RadioGroupItem value={station.id} id={station.id} className="mt-1" />
        <div className="flex-1 space-y-3">
          {/* Station Name and Code */}
          <div>
            <h4 className="font-semibold text-base md:text-lg text-foreground">
              {station.stationName}
            </h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              Code: {station.stationCode}
            </p>
          </div>

          {/* Address */}
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="text-muted-foreground">
              <p>{station.address}</p>
              <p>
                {station.region}, {station.city}
              </p>
            </div>
          </div>

          {/* Operating Hours */}
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground">{station.operatingHours}</span>
          </div>

          {/* Notes */}
          {station.notes && (
            <div className="flex items-start gap-2 text-sm">
              <Info className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <span className="text-muted-foreground">{station.notes}</span>
            </div>
          )}

          {/* Pricing Info */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-border">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Service Fee:</span>
              <span className="font-semibold text-sm md:text-base text-foreground">
                {shippingPrice.currency} {shippingPrice.amount}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Ready in:</span>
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
