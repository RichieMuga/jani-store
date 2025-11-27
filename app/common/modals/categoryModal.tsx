"use client";

import { cn } from "@/lib/utils";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FaTimes,
  FaPlus,
  FaTrashAlt,
  FaEdit,
  FaCircle,
  FaDotCircle,
} from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/lib/frontend/store";
import { closeCategoryModal } from "@/lib/frontend/features/modals/categoryModalSlice";

export default function CategoryModals() {
  const dispatch = useDispatch();
  const { isOpen, modalType, selectedCategory } = useSelector(
    (state: RootState) => state.categoryModal,
  );

  // State for radio buttons in delete modal
  const [deleteOption, setDeleteOption] = useState<
    "uncategorized" | "another" | "permanent"
  >("uncategorized");
  const [destinationCategory, setDestinationCategory] = useState("No"); // For select dropdown

  const handleClose = () => {
    dispatch(closeCategoryModal());
    // Reset local states when modal closes
    setDeleteOption("uncategorized");
    setDestinationCategory("No");
  };

  const renderModalContent = () => {
    const baseButtonClasses =
      "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2";

    return (
      <>
        <DialogHeader className="p-6 pb-4 border-b relative">
          <DialogTitle className="text-lg font-semibold">
            {modalType === "add"
              ? "Add New Category"
              : modalType === "edit"
                ? "Edit Category"
                : "Delete Category"}
          </DialogTitle>
          <button
            className="absolute top-4 right-4 rounded-full h-10 w-10 hover:bg-gray-100 hover:text-accent-foreground"
            onClick={handleClose}
            aria-label="Close"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </DialogHeader>
        <div className="p-6 space-y-4">
          {modalType === "add" && (
            <>
              <div>
                <Label
                  htmlFor="category-name-add"
                  className="text-sm font-medium"
                >
                  Category Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="category-name-add"
                  placeholder="Enter category name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="category-description-add"
                  className="text-sm font-medium"
                >
                  Category description (optional)
                </Label>
                <Textarea
                  id="category-description-add"
                  placeholder="Enter category description"
                  className="mt-1 min-h-[80px]"
                />
              </div>
            </>
          )}
          {modalType === "edit" && (
            <>
              <div>
                <Label
                  htmlFor="category-name-edit"
                  className="text-sm font-medium"
                >
                  Category Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="category-name-edit"
                  placeholder="Enter category name"
                  defaultValue={selectedCategory?.name || ""}
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="category-description-edit"
                  className="text-sm font-medium"
                >
                  Category description (optional)
                </Label>
                <Textarea
                  id="category-description-edit"
                  placeholder="Enter category description"
                  defaultValue={selectedCategory?.description || ""}
                  className="mt-1 min-h-[80px]"
                />
              </div>
            </>
          )}
          {modalType === "delete" && (
            <>
              <p className="text-sm text-gray-700">
                This category contains {selectedCategory?.itemCount || 0} items.
                What would you like to do with them?
              </p>
              <div>
                <Label htmlFor="category-name-delete" className="sr-only">
                  Category Name
                </Label>
                <Input
                  id="category-name-delete"
                  value={selectedCategory?.name || ""}
                  readOnly
                  className="mt-1 bg-gray-50 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {selectedCategory?.itemCount || 0} items
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    id="move-uncategorized"
                    name="delete-option"
                    value="uncategorized"
                    checked={deleteOption === "uncategorized"}
                    onChange={() => setDeleteOption("uncategorized")}
                    className="hidden"
                  />
                  <Label
                    htmlFor="move-uncategorized"
                    className="flex items-center cursor-pointer text-sm font-medium text-gray-700"
                  >
                    {deleteOption === "uncategorized" ? (
                      <FaDotCircle className="h-4 w-4 text-teal-700 mr-2" />
                    ) : (
                      <FaCircle className="h-4 w-4 text-gray-400 mr-2" />
                    )}
                    Move items to &quot;Uncategorized&quot;
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    id="move-another"
                    name="delete-option"
                    value="another"
                    checked={deleteOption === "another"}
                    onChange={() => setDeleteOption("another")}
                    className="hidden"
                  />
                  <Label
                    htmlFor="move-another"
                    className="flex items-center cursor-pointer text-sm font-medium text-gray-700"
                  >
                    {deleteOption === "another" ? (
                      <FaDotCircle className="h-4 w-4 text-teal-700 mr-2" />
                    ) : (
                      <FaCircle className="h-4 w-4 text-gray-400 mr-2" />
                    )}
                    Move items to another category
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    id="delete-permanent"
                    name="delete-option"
                    value="permanent"
                    checked={deleteOption === "permanent"}
                    onChange={() => setDeleteOption("permanent")}
                    className="hidden"
                  />
                  <Label
                    htmlFor="delete-permanent"
                    className="flex items-center cursor-pointer text-sm font-medium text-gray-700"
                  >
                    {deleteOption === "permanent" ? (
                      <FaDotCircle className="h-4 w-4 text-teal-700 mr-2" />
                    ) : (
                      <FaCircle className="h-4 w-4 text-gray-400 mr-2" />
                    )}
                    Delete all items permanently
                  </Label>
                </div>
              </div>

              {deleteOption === "another" && (
                <div>
                  <Label
                    htmlFor="select-destination"
                    className="text-sm font-medium"
                  >
                    select destination category
                  </Label>
                  <select
                    id="select-destination"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                    value={destinationCategory}
                    onChange={(e) => setDestinationCategory(e.target.value)}
                  >
                    <option value="No">No</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Dairy">Dairy</option>
                  </select>
                </div>
              )}
            </>
          )}
        </div>
        <div className="flex justify-end gap-3 p-6 pt-4 border-t">
          <button
            className={cn(
              baseButtonClasses,
              "border border-input bg-background hover:bg-gray-100 hover:text-accent-foreground",
            )}
            onClick={handleClose}
          >
            Cancel
          </button>
          {modalType === "add" && (
            <button
              className={cn(
                baseButtonClasses,
                "bg-teal-700 text-white hover:bg-teal-800",
              )}
            >
              <FaPlus className="w-4 h-4 mr-2" /> Add Category
            </button>
          )}
          {modalType === "edit" && (
            <button
              className={cn(
                baseButtonClasses,
                "bg-teal-700 text-white hover:bg-teal-800",
              )}
            >
              <FaEdit className="w-4 h-4 mr-2" /> Update Category
            </button>
          )}
          {modalType === "delete" && (
            <button
              className={cn(
                baseButtonClasses,
                "bg-red-500 text-white hover:bg-red-600",
              )}
            >
              <FaTrashAlt className="w-4 h-4 mr-2" /> Delete Category
            </button>
          )}
        </div>
      </>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] p-0">
        {renderModalContent()}
      </DialogContent>
    </Dialog>
  );
}
