"use client"

import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Trash2, X } from "lucide-react"
import { useAppDispatch, useAppSelector} from "@/lib/frontend/hooks/hook"
import { closeDeleteModal } from "@/lib/frontend/features/modals/promoModalSlice"

export function DeletePromoModal() {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector((state) => state.promoModals.isDeleteOpen)
  const selectedPromo = useAppSelector((state) => state.promoModals.selectedPromo)

  const handleClose = () => {
    dispatch(closeDeleteModal())
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader className="relative">
          <button onClick={handleClose} className="absolute right-0 top-0 text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-8">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-gray-200">
            <Trash2 className="h-12 w-12 text-red" />
          </div>

          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Are you sure yoo sure you want to delete promo {selectedPromo?.name}&apos;s name?
            </h2>
          </div>

          <div className="flex gap-3 w-full">
            <Button
              onClick={handleClose}
              variant="outline"
              className="flex-1 border-primaryGreen text-primaryGreen hover:bg-[#C6F6D5] bg-transparent"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleClose()
              }}
              className="flex-1 bg-red hover:bg-red/90 text-white"
            >
              Confirm
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
