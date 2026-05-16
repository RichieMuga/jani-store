"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { IoMdClose } from "react-icons/io";
import { Loader2 } from "lucide-react";

import { closeSizeModal } from "@/lib/frontend/features/modals/sizeModalSlice";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface RootState {
  sizeModal: {
    isOpen: boolean;
    modalType: "add" | "edit" | "delete" | null;
    selectedSize: any;
  };
}

interface ApiError {
  error: string;
  details?:
  | { productsCount?: number; mappingsCount?: number }
  | { path: string[]; message: string }[];
}

interface SizeModalProps {
  // Called after a successful mutation so the parent can re-fetch
  // exactly the data it needs — no polling, no global store bloat.
  onSuccess?: (action: "add" | "edit" | "delete") => void;
}

export default function SizeModal({ onSuccess = () => { } }: SizeModalProps) {
  const dispatch = useDispatch();
  const { isOpen, modalType, selectedSize } = useSelector(
    (state: RootState) => state.sizeModal,
  );

  const [formData, setFormData] = useState({
    name: "",
    abbreviation: "",
    description: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (modalType === "edit" && selectedSize) {
      setFormData({
        name: selectedSize.name || "",
        abbreviation: selectedSize.abbreviation || "",
        description: selectedSize.description || "",
      });
    } else {
      setFormData({ name: "", abbreviation: "", description: "" });
    }
    setApiError(null);
  }, [modalType, selectedSize, isOpen]);

  const handleClose = () => {
    if (isSubmitting) return;
    dispatch(closeSizeModal());
  };

  // ── CREATE ──────────────────────────────────────────────────────────────────
  const handleCreate = async () => {
    const res = await fetch("/api/sizes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sizeName: formData.name,
        productType: formData.description || undefined,
      }),
    });

    if (!res.ok) {
      const body: ApiError = await res
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new Error(body.error ?? "Failed to create size");
    }
  };

  // ── UPDATE ──────────────────────────────────────────────────────────────────
  const handleUpdate = async () => {
    const res = await fetch(`/api/sizes/${selectedSize.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sizeName: formData.name || undefined,
        productType: formData.description || undefined,
      }),
    });

    if (!res.ok) {
      const body: ApiError = await res
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new Error(body.error ?? "Failed to update size");
    }
  };

  // ── DELETE ──────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch(`/api/sizes/${selectedSize.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const body: ApiError = await res
          .json()
          .catch(() => ({ error: "Request failed" }));

        if (
          res.status === 409 &&
          body.details &&
          !Array.isArray(body.details) &&
          body.details.productsCount !== undefined
        ) {
          throw new Error(
            `${body.error} (${body.details.productsCount} product(s), ${body.details.mappingsCount} mapping(s))`,
          );
        }

        throw new Error(body.error ?? "Failed to delete size");
      }

      dispatch(closeSizeModal());
      onSuccess("delete"); // re-fetch page 1 in the parent
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── FORM SUBMIT (add / edit) ─────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setApiError(null);

    try {
      if (modalType === "add") {
        await handleCreate();
        dispatch(closeSizeModal());
        onSuccess("add"); // re-fetch page 1 in the parent
      } else if (modalType === "edit") {
        await handleUpdate();
        dispatch(closeSizeModal());
        onSuccess("edit"); // re-fetch current page in the parent
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">
            {modalType === "add" && "Add New Size"}
            {modalType === "edit" && "Edit Size"}
            {modalType === "delete" && "Delete Size"}
          </h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
          >
            <IoMdClose className="h-4 w-4" />
          </button>
        </div>

        {/* Global API error banner */}
        {apiError && (
          <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
            {apiError}
          </div>
        )}

        {/* ── DELETE VIEW ── */}
        {modalType === "delete" ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this size? This action cannot be
              undone.
            </p>
            <div className="bg-gray-50 p-3 rounded border">
              <span className="font-medium">{selectedSize?.name}</span>
              {selectedSize?.abbreviation && (
                <span className="ml-2 text-gray-500">
                  {selectedSize.abbreviation}
                </span>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleClose}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting…
                  </>
                ) : (
                  "Delete Size"
                )}
              </button>
            </div>
          </div>
        ) : (
          /* ── ADD / EDIT FORM ── */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Size Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="Enter size name"
                required
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Size Abbreviation <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.abbreviation}
                onChange={(e) =>
                  setFormData({ ...formData, abbreviation: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="Enter size abbreviation e.g. L"
                required
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Type{" "}
                <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="e.g. clothing, footwear, accessories"
                rows={3}
                disabled={isSubmitting}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {modalType === "add" ? "Adding…" : "Updating…"}
                  </>
                ) : modalType === "add" ? (
                  "Add Size"
                ) : (
                  "Update Size"
                )}
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
