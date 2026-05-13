"use client";

import { useState } from "react";
import { Provider, useDispatch } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { Plus, Tag, Menu, User } from "lucide-react";
import SizeCard from "@/app/common/cards/sizeAdminCard";
import SizeModal from "@/app/common/modals/sizeModal";
import sizeModalReducer, {
  openAddModal,
  type Size,
} from "@/lib/frontend/features/modals/sizeModalSlice";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin";

// Create store
const store = configureStore({
  reducer: {
    sizeModal: sizeModalReducer,
  },
});

const DUMMY_SIZES: Size[] = [
  {
    id: "1",
    name: "250 ml",
    abbreviation: "250 ml",
    description: "Drinks and Refreshments",
    category: "Drinks and Refreshments",
    status: "Active",
  },
  {
    id: "2",
    name: "Small",
    abbreviation: "S",
    description: "Shirts and T-shirts",
    category: "Shirts and T-shirts",
    status: "Active",
  },
  {
    id: "3",
    name: "Medium",
    abbreviation: "M",
    description: "Shirts and T-shirts",
    category: "Shirts and T-shirts",
    status: "Active",
  },
  {
    id: "4",
    name: "Large",
    abbreviation: "L",
    description: "Shirts",
    category: "Shirts",
    status: "Active",
  },
  {
    id: "5",
    name: "Large",
    abbreviation: "L",
    description: "Shirts",
    category: "Shirts",
    status: "Active",
  },
];

function SizesPageContent() {
  const dispatch = useDispatch();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 max-w-6xl mx-auto">
        {/* Stats Card */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-1">
                Total Sizes
              </h2>
              <p className="text-3xl font-bold">{DUMMY_SIZES.length}</p>
            </div>
            <div className="bg-teal-100 p-3 rounded-lg">
              <Tag className="h-8 w-8 text-teal-600" />
            </div>
          </div>
        </div>

        {/* Add New Size Button */}
        <button
          onClick={() => dispatch(openAddModal())}
          className="w-full bg-teal-600 text-white py-3 px-4 rounded-lg hover:bg-teal-700 transition-colors mb-6 flex items-center justify-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Add new Size
        </button>

        {/* Sizes List */}
        <div className="space-y-4 mb-6">
          {DUMMY_SIZES.map((size) => (
            <SizeCard key={size.id} size={size} />
          ))}
        </div>

        {/* Pagination */}
        {/*<PaginationAdmin />*/}
      </div>

      <SizeModal />
    </div>
  );
}

export default function SizesPage() {
  return (
    <Provider store={store}>
      <SizesPageContent />
    </Provider>
  );
}
