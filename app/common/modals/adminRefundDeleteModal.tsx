"use client"

import { useDispatch, useSelector } from "react-redux"
import { closeDeleteRefundModal } from "@/lib/frontend/features/modals/rerfundsModalSlice"
import type { RootState } from "@/lib/frontend/store"
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

export function DeleteRefundModal() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.refundModals.deleteRefundModal.isOpen)

  const handleClose = () => {
    dispatch(closeDeleteRefundModal())
  }

  const handleConfirm = () => {
    // Handle delete logic here
    handleClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 rounded-full border-4 border-gray-200 flex items-center justify-center">
              <Trash2 className="w-10 h-10 text-red" />
            </div>
          </div>
        </DialogHeader>

        <div className="text-center space-y-2">
          <h2 className="text-lg font-semibold text-gray-900">Are you sure yoo sure you want to delete refund?</h2>
          <p className="text-sm text-gray-500">This action cannot be undone</p>
        </div>

        <div className="flex gap-3 pt-6">
          <Button
            onClick={handleClose}
            variant="outline"
            className="flex-1 border-primaryGreen text-primaryGreen hover:bg-primaryGreen/10 bg-transparent"
          >
            Cancel
          </Button>
          <Button onClick={handleConfirm} className="flex-1 bg-red hover:bg-red/90 text-white">
            Confirm
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
