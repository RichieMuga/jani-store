"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { IoMdClose } from "react-icons/io";

import { closeSizeModal } from "@/lib/frontend/features/modals/sizeModalSlice";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface RootState {
  sizeModal: {
    isOpen: boolean;
    modalType: "add" | "edit" | "delete" | null;
    selectedSize: any;
  };
}

export default function SizeModal() {
  const dispatch = useDispatch();
  const { isOpen, modalType, selectedSize } = useSelector(
    (state: RootState) => state.sizeModal,
  );

  const [formData, setFormData] = useState({
    name: "",
    abbreviation: "",
    description: "",
  });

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
  }, [modalType, selectedSize]);

  const handleClose = () => {
    dispatch(closeSizeModal());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log("Form submitted:", formData);
    handleClose();
  };

  const handleDelete = () => {
    // Handle delete logic here
    console.log("Deleting size:", selectedSize);
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">
            {modalType === "add" && "Add New Size"}
            {modalType === "edit" && "Edit Size"}
            {modalType === "delete" && "Delete Category"}
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <IoMdClose className="h-4 w-4" />
          </button>
        </div>

        {modalType === "delete" ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this size? This action cannot be
              undone.
            </p>
            <div className="bg-gray-50 p-3 rounded border">
              <span className="font-medium">{selectedSize?.name}</span>
              <span className="ml-2 text-gray-500">S</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red text-white rounded-md hover:bg-white hover:border hover:border-red hover:text-red"
              >
                Delete Size
              </button>
            </div>
          </div>
        ) : (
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
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Size description (optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="Enter size description"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
              >
                {modalType === "add" ? "Add Size" : "Update Size"}
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
