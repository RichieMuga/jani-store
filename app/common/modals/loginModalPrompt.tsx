"use client"

import { useDispatch, useSelector } from "react-redux"
import { closeLoginModal } from "@/lib/frontend/features/modals/loginModalSlice"
import type { RootState } from "@/lib/frontend/store"
import Link from "next/link"
import { X } from "lucide-react"
import { useRouter } from "next/navigation"

export function LoginModal() {
  const router = useRouter()
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.loginModal.isOpen)

  if (!isOpen) return null

  const handleClose = () => {
    dispatch(closeLoginModal())
  }
  const handleSignInClick = () => {
    dispatch(closeLoginModal())
    router.push("auth/login")
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/50" onClick={handleClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-md bg-white rounded-lg shadow-lg">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Close modal"
          >
            <X size={24} />
          </button>

          {/* Content */}
          <div className="p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">Sign In Required</h2>
            <p className="text-muted-foreground mb-6">Please log in to add items to your cart</p>

            {/* Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleSignInClick}
                className="block w-full py-3 px-4 bg-primaryGreen text-white font-medium rounded-md hover:bg-secondaryGreen transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={handleClose}
                className="w-full py-3 px-4 border-2 border-gray text-foreground font-medium rounded-md hover:bg-muted transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

