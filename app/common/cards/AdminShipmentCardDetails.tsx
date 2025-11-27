"use client"

import { useDispatch } from "react-redux"
import { openEditModal } from "@/lib/frontend/features/modals/shipmentModalSlice"
import type { Shipment } from "@/lib/frontend/mockData/shipment-dummy-data"
import { Card } from "@/components/ui/card"
import { FiMapPin, FiPhone, FiMail, FiBox, FiCalendar, FiMoreVertical } from "react-icons/fi"

interface ShipmentListProps {
  shipments: Shipment[]
}

const statusColors: Record<string, { bg: string; text: string; dot: string }> = {
  pending: { bg: "bg-pending", text: "text-orange-700", dot: "bg-orange-500" },
  "in-transit": { bg: "bg-processing/10", text: "text-processing", dot: "bg-processing" },
  delivered: { bg: "bg-delivered/10", text: "text-delivered", dot: "bg-delivered" },
  cancelled: { bg: "bg-cancelled/10", text: "text-cancelled", dot: "bg-cancelled" },
}

export default function ShipmentList({ shipments }: ShipmentListProps) {
  const dispatch = useDispatch()

  return (
    <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Shipments ({shipments.length})</h2>
      {shipments.map((shipment) => {
        const statusColor = statusColors[shipment.status] || statusColors.pending
        return (
          <Card
            key={shipment.id}
            className="cursor-pointer p-4 hover:bg-secondary/50 transition-colors"
            onClick={() => dispatch(openEditModal(shipment.id))}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1">
                <div className={`rounded-lg ${statusColor.bg} p-3`}>
                  <FiBox className={statusColor.text} size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{shipment.trackingNumber}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${statusColor.bg} ${statusColor.text}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${statusColor.dot}`} />
                      {shipment.status.charAt(0).toUpperCase() + shipment.status.slice(1)}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FiMapPin size={16} />
                      <span>Route</span>
                    </div>
                    <div className="text-sm font-medium text-foreground">From {shipment.originalAddress}</div>
                    <div className="text-sm font-medium text-foreground">To {shipment.destinationAddress}</div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FiPhone size={16} />
                      <span>{shipment.phoneNumber}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FiMail size={16} />
                      <span>{shipment.email}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FiBox size={16} />
                      <span>{shipment.packageContents}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FiCalendar size={16} />
                      <span>ETA: {shipment.estimatedDeliveryDate}</span>
                    </div>

                    <div className="text-sm font-medium text-foreground">
                      KES {shipment.shippingCost.toLocaleString()}
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">Created {shipment.createdDate}</p>
                </div>
              </div>

              <button className="rounded-md p-2 hover:bg-secondary">
                <FiMoreVertical size={20} className="text-muted-foreground" />
              </button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
