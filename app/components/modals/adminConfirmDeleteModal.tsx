"use client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FaTrashAlt, FaTimes } from "react-icons/fa"; // Using react-icons

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  productName: string;
}

export function DeleteConfirmationModal({
  isOpen,
  onOpenChange,
  onConfirm,
  productName,
}: DeleteConfirmationModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] p-6 bg-white rounded-lg shadow-lg">
        <DialogHeader className="flex flex-col items-center text-center">
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <FaTimes className="h-6 w-6" />
          </button>
          <div className="w-24 h-24 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <FaTrashAlt className="h-12 w-12 text-red-500" color="#EB001B" />
          </div>
          <DialogTitle className="text-xl font-bold text-gray-900">
            Confirm Deletion
          </DialogTitle>
          <DialogDescription className="text-gray-600 mt-2">
            Are you sure you want to delete {productName}?
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={() => onOpenChange(false)}
            className="px-6 py-2 border border-primaryGreen text-primaryGreen rounded-md hover:bg-secondaryDarkGreen focus:outline-none focus:ring-2 focus:ring-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2 bg-red text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            Confirm
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
