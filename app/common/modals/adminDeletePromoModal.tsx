"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, X, Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/frontend/hooks/hook";
import { closeDeleteModal } from "@/lib/frontend/features/modals/promoModalSlice";
import type { Promo } from "@/app/(seller)/seller/promos-and-discounts/page";

export function DeletePromoModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.promoModals.isDeleteOpen);
  const selectedPromo = useAppSelector(
    (state) => state.promoModals.selectedPromo,
  ) as Promo | null;

  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (isDeleting) return;
    dispatch(closeDeleteModal());
    setError(null);
  };

  const handleConfirm = async () => {
    if (!selectedPromo) return;
    setIsDeleting(true);
    setError(null);

    try {
      const res = await fetch(`/api/promos/${selectedPromo.id}`, {
        method: "DELETE",
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Failed to delete promo");
        return;
      }

      handleClose();
      window.location.reload();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader className="relative">
          <button
            onClick={handleClose}
            className="absolute right-0 top-0 text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-8">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-gray-200">
            <Trash2 className="h-12 w-12 text-red" />
          </div>

          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Delete promo?
            </h2>
            <p className="text-sm text-gray-500">
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-gray-700">
                {selectedPromo?.promoName}
              </span>
              ? This action cannot be undone.
            </p>
          </div>

          {error && (
            <div className="w-full rounded-md bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex gap-3 w-full">
            <Button
              onClick={handleClose}
              disabled={isDeleting}
              variant="outline"
              className="flex-1 border-primaryGreen text-primaryGreen hover:bg-[#C6F6D5] bg-transparent"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isDeleting}
              className="flex-1 bg-red hover:bg-red/90 text-white"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Confirm"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
