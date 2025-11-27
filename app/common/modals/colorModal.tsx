"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X } from "lucide-react";
import { closeColorModal } from "@/lib/frontend/features/modals/colorModalSlice";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface RootState {
  colorModal: {
    isOpen: boolean;
    modalType: "add" | "edit" | "delete" | null;
    selectedColor: any;
  };
}

export default function ColorModal() {
  const dispatch = useDispatch();
  const { isOpen, modalType, selectedColor } = useSelector(
    (state: RootState) => state.colorModal,
  );

  const [formData, setFormData] = useState({
    name: "",
    hexCode: "",
    description: "",
  });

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
  }, [modalType, selectedColor]);

  const handleClose = () => {
    dispatch(closeColorModal());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log("Form submitted:", formData);
    handleClose();
  };

  const handleDelete = () => {
    // Handle delete logic here
    console.log("Deleting color:", selectedColor);
    handleClose();
  };

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    // Ensure hex code starts with # and is valid
    if (!value.startsWith("#")) {
      value = "#" + value;
    }
    setFormData({ ...formData, hexCode: value });
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">
            {modalType === "add" && "Add New Color"}
            {modalType === "edit" && "Edit Color"}
            {modalType === "delete" && "Delete Color"}
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {modalType === "delete" ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this size? This action cannot be
              undone.
            </p>
            <div className="bg-gray-50 p-3 rounded border flex items-center gap-3">
              <div
                className="w-6 h-6 rounded border border-gray-200"
                style={{ backgroundColor: selectedColor?.hexCode }}
              />
              <span className="font-medium">{selectedColor?.name}</span>
              <span className="text-gray-500 font-mono">
                {selectedColor?.hexCode}
              </span>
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
                Delete Color
              </button>
            </div>
          </div>
        ) : (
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
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Color hex code <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <div className="flex items-center border border-gray-300 rounded-md focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-teal-500">
                  <span className="px-3 py-2 text-gray-500 bg-gray-50 border-r border-gray-300">
                    #
                  </span>
                  <input
                    type="text"
                    value={formData.hexCode.replace("#", "")}
                    onChange={handleHexChange}
                    className="flex-1 px-3 py-2 border-0 focus:outline-none"
                    placeholder="Enter color hex code"
                    maxLength={6}
                    required
                  />
                </div>
                <div
                  className="w-10 h-10 rounded border border-gray-300"
                  style={{ backgroundColor: formData.hexCode || "#ffffff" }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Color description (optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="Enter color description"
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
                {modalType === "add" ? "Add Color" : "Update Color"}
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
