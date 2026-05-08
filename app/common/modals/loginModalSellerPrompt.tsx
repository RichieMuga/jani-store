"use client";
import { useDispatch, useSelector } from "react-redux";
import { closeSellerLoginModal } from "@/lib/frontend/features/modals/sellerLoginModalSlice";
import type { RootState } from "@/lib/frontend/store";
import { X, Store } from "lucide-react";
import { useRouter } from "next/navigation";

export function SellerLoginModal() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isOpen = useSelector(
    (state: RootState) => state.sellerLoginModal.isOpen,
  );

  if (!isOpen) return null;

  const handleClose = () => {
    dispatch(closeSellerLoginModal());
  };

  const handleSignInClick = () => {
    dispatch(closeSellerLoginModal());
    router.push("/seller/auth/login");
  };

  const handleRegisterClick = () => {
    dispatch(closeSellerLoginModal());
    router.push("/seller/auth/signup");
  };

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
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-primaryGreen/10 rounded-full">
                <Store size={32} className="text-primaryGreen" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mb-2">
              Seller Access Required
            </h2>
            <p className="text-muted-foreground mb-6">
              Please sign in to your seller account to manage your listings and
              orders
            </p>

            {/* Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleSignInClick}
                className="block w-full py-3 px-4 bg-primaryGreen text-white font-medium rounded-md hover:bg-secondaryGreen transition-colors"
              >
                Sign In as Seller
              </button>
              <button
                onClick={handleRegisterClick}
                className="w-full py-3 px-4 border-2 border-primaryGreen text-primaryGreen font-medium rounded-md hover:bg-primaryGreen/5 transition-colors"
              >
                Register as Seller
              </button>
              <button
                onClick={handleClose}
                className="w-full py-3 px-4 border-2 border-gray text-foreground font-medium rounded-md hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
