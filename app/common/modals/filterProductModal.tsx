"use client";

import { IoClose } from "react-icons/io5";
import { toggleFilterModal } from "@/lib/frontend/features/modals/filterModalSlice";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/lib/frontend/store";
import ProductFilterOptionsAdmin from "@/app/common/cards/adminProductFilterOptionsCard";

export default function FilterProductModal() {
  const dispatch = useDispatch();
  const isOpen = useSelector(
    (state: RootState) => state.filterModal.isModalOpen,
  );

  const handleClose = () => {
    dispatch(toggleFilterModal());
  };

  const handleClearAll = () => {
    // This would typically dispatch an action to clear filters in Redux
    // For now, we'll just log it or let OrderFilterOptionsAdmin handle its own state reset
    console.log("Clear all filters from modal");
  };

  const handleApplyFilter = () => {
    // This would typically dispatch an action to apply filters
    console.log("Apply filters from modal");
    handleClose(); // Close modal after applying
  };

  return (
    <div>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 z-40"
          onClick={handleClose}
        />
      )}

      {/* Bottom Filter Modal */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 transform transition-transform duration-300 ease-out max-h-[90vh] h-full flex flex-col ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Header - Fixed */}
        <div className="flex items-center justify-between p-4 border-b bg-white rounded-t-2xl flex-shrink-0">
          <h2 className="text-lg font-semibold">Filter Products</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={handleClearAll}
              className="text-teal-600 text-sm font-medium hover:text-teal-700 transition-colors"
            >
              Clear all
            </button>
            <button
              onClick={handleClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <IoClose className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <ProductFilterOptionsAdmin />
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="flex gap-3 p-4 border-t bg-white flex-shrink-0">
          <button
            onClick={handleClose} // Use handleClose for Cancel
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApplyFilter}
            className="flex-1 px-4 py-3 bg-primaryGreen text-white rounded-lg font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors"
          >
            Apply filter
          </button>
        </div>
      </div>
    </div>
  );
}
