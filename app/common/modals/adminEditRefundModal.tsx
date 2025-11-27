"use client"

import { useDispatch, useSelector } from "react-redux"
import { closeEditRefundModal } from "@/lib/frontend/features/modals/rerfundsModalSlice"
import type { RootState } from "@/lib/frontend/store"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

export function EditRefundModal() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.refundModals.editRefundModal.isOpen)
  const [status, setStatus] = useState("Approved")
  const [refundAmount, setRefundAmount] = useState("KES 2000")
  const [adminNotes, setAdminNotes] = useState("")

  const handleClose = () => {
    dispatch(closeEditRefundModal())
  }

  const handleUpdate = () => {
    // Handle update logic here
    handleClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit return request</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <Label htmlFor="status" className="text-sm font-medium text-gray-900">
              Status <span className="text-red">*</span>
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status" className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="refund-amount" className="text-sm font-medium text-gray-900">
              Refund amount
            </Label>
            <Input
              id="refund-amount"
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="admin-notes" className="text-sm font-medium text-gray-900">
              Admin notes <span className="text-red">*</span>
            </Label>
            <Textarea
              id="admin-notes"
              placeholder="Add additional notes..."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="mt-2 min-h-24"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={handleUpdate} className="flex-1 bg-primaryGreen hover:bg-primaryGreen/90 text-white">
              Update return
            </Button>
            <Button onClick={handleClose} variant="outline" className="flex-1 bg-transparent">
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
