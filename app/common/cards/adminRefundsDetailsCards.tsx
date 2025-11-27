"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Refund } from "@/lib/frontend/mockData/refund-dummy-data"
import { useDispatch } from "react-redux"
import { openEditRefundModal, openDeleteRefundModal } from "@/lib/frontend/features/modals/rerfundsModalSlice"
import { Checkbox } from "@/components/ui/checkbox"

interface RefundCardProps {
  refund: Refund
}

const statusColors: Record<string, string> = {
  Pending: "bg-pending text-gray-800",
  Approved: "bg-active text-gray-800",
  Rejected: "bg-red text-white",
  Completed: "bg-shipped text-white",
}

export function RefundCard({ refund }: RefundCardProps) {
  const dispatch = useDispatch()

  return (
    <Card className="p-6 border border-gray-200 rounded-lg shadow-sm">
      <div className="flex items-start gap-4">
        <Checkbox className="mt-1" />
        <div className="flex-1">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">{refund.productName}</h3>
              <p className="text-sm text-gray-600 mt-1">Order: {refund.orderId}</p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-gray-700">
              <span className="font-medium">Customer:</span> {refund.customerEmail}
            </p>
            <p className="text-gray-700">
              <span className="font-medium">Reason:</span> {refund.reason}
            </p>
            <p className="text-gray-700">
              <span className="font-medium">Refund Amount:</span> KES {refund.refundAmount}
            </p>
            <div className="flex items-center gap-2">
              <span className="font-medium">Status:</span>
              <span className={`px-3 py-1 rounded text-xs font-medium ${statusColors[refund.status]}`}>
                {refund.status}
              </span>
            </div>
            <p className="text-gray-700">
              <span className="font-medium">Request Date:</span> {refund.requestDate}
            </p>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={() => dispatch(openEditRefundModal(refund.id))}
              className="flex-1 bg-primaryGreen hover:bg-primaryGreen/90 text-white"
            >
              Edit
            </Button>
            <Button
              onClick={() => dispatch(openDeleteRefundModal(refund.id))}
              variant="outline"
              className="flex-1 border-red text-red hover:bg-red/10"
            >
              Delete
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
