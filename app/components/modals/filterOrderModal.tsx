"use client"

import { IoClose } from "react-icons/io5"
import { toggleFilterModal } from "@/app/lib/features/modals/filterModalSlice"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/app/lib/store"
import OrderFilterOptionsAdmin from "@/app/components/custom/filterOptions"

export default function FilterOrderModal() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.filterModal.isModalOpen)

  const handleClose = () => {
    dispatch(toggleFilterModal())
  }

  return (
    <div>
      {/* Overlay */}
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-70 z-40" onClick={handleClose} />}

      {/* Bottom Filter Modal */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 transform transition-transform duration-300 ease-out max-h-[90vh] flex flex-col ${isOpen ? "translate-y-0" : "translate-y-full"
          }`}
      >
        {/* Header - Fixed */}
        <div className="flex items-center justify-between p-4 border-b bg-white rounded-t-2xl flex-shrink-0">
          <h2 className="text-lg font-semibold">Filter Orders</h2>
          <button onClick={handleClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <OrderFilterOptionsAdmin onClose={handleClose} />
        </div>
      </div>
    </div>
  )
}

