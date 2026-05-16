"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X, Loader2 } from "lucide-react";
import { closeColorModal } from "@/lib/frontend/features/modals/colorModalSlice";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface RootState {
  colorModal: {
    isOpen: boolean;
    modalType: "add" | "edit" | "delete" | null;
    selectedColor: any;
  };
}

interface ApiError {
  error: string;
  details?:
  | { productsCount?: number; mappingsCount?: number }
  | { path: string[]; message: string }[];
}

interface ColorModalProps {
  onSuccess?: (action: "add" | "edit" | "delete") => void;
}

export default function ColorModal({ onSuccess = () => { } }: ColorModalProps) {
  const dispatch = useDispatch();
  const { isOpen, modalType, selectedColor } = useSelector(
    (state: RootState) => state.colorModal,
  );

  const [formData, setFormData] = useState({
    name: "",
    hexCode: "",
    description: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (modalType === "edit" && selectedColor) {
      setFormData({
        name: selectedColor.name || "",
        hexCode: selectedColor.hexCode || "",
        description: selectedColor.description || "",
      });
    } else {
      setFormData({ name: "", hexCode: "", description: "" });
    }
    setApiError(null);
  }, [modalType, selectedColor, isOpen]);

  const handleClose = () => {
    if (isSubmitting) return;
    dispatch(closeColorModal());
  };

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (!value.startsWith("#")) {
      value = "#" + value;
    }
    setFormData({ ...formData, hexCode: value });
  };

  // ── CREATE ──────────────────────────────────────────────────────────────────
  const handleCreate = async () => {
    const res = await fetch("/api/colors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        colorName: formData.name,
        colorHex: formData.hexCode,
      }),
    });

    if (!res.ok) {
      const body: ApiError = await res
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new Error(body.error ?? "Failed to create color");
    }
  };

  // ── UPDATE ──────────────────────────────────────────────────────────────────
  const handleUpdate = async () => {
    const res = await fetch(`/api/colors/${selectedColor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        colorName: formData.name || undefined,
        colorHex: formData.hexCode || undefined,
      }),
    });

    if (!res.ok) {
      const body: ApiError = await res
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new Error(body.error ?? "Failed to update color");
    }
  };

  // ── DELETE ──────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch(`/api/colors/${selectedColor.id}`, {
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

        throw new Error(body.error ?? "Failed to delete color");
      }

      dispatch(closeColorModal());
      onSuccess("delete");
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
        dispatch(closeColorModal());
        onSuccess("add");
      } else if (modalType === "edit") {
        await handleUpdate();
        dispatch(closeColorModal());
        onSuccess("edit");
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
            {modalType === "add" && "Add New Color"}
            {modalType === "edit" && "Edit Color"}
            {modalType === "delete" && "Delete Color"}
          </h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
          >
            <X className="h-4 w-4" />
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
              Are you sure you want to delete this color? This action cannot be
              undone.
            </p>
            <div className="bg-gray-50 p-3 rounded border flex items-center gap-3">
              <div
                className="w-6 h-6 rounded border border-gray-200 flex-shrink-0"
                style={{ backgroundColor: selectedColor?.hexCode }}
              />
              <span className="font-medium">{selectedColor?.name}</span>
              <span className="text-gray-500 font-mono text-sm">
                {selectedColor?.hexCode}
              </span>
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
                  "Delete Color"
                )}
              </button>
            </div>
          </div>
        ) : (
          /* ── ADD / EDIT FORM ── */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Color Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="Enter color name"
                required
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Color Hex Code <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <div className="flex flex-1 items-center border border-gray-300 rounded-md focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-teal-500">
                  <span className="px-3 py-2 text-gray-500 bg-gray-50 border-r border-gray-300 rounded-l-md">
                    #
                  </span>
                  <input
                    type="text"
                    value={formData.hexCode.replace("#", "")}
                    onChange={handleHexChange}
                    className="flex-1 px-3 py-2 border-0 focus:outline-none rounded-r-md"
                    placeholder="e.g. FF0000"
                    maxLength={6}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div
                  className="w-10 h-10 rounded border border-gray-300 flex-shrink-0 transition-colors"
                  style={{ backgroundColor: formData.hexCode || "#ffffff" }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description{" "}
                <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="Enter color description"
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
                  "Add Color"
                ) : (
                  "Update Color"
                )}
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
