"use client";

import { useState } from "react";
import { Provider, useDispatch } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { Plus, Palette, Menu, User } from "lucide-react";

import ColorCard from "@/app/components/cards/colorAdminCard";
import ColorModal from "@/app/components/modals/colorModal";
import colorModalReducer, {
  openAddModal,
  type Color,
} from "@/app/lib/features/modals/colorModalSlice";
import PaginationAdmin from "@/app/components/pagination/paginationAdmin";

// Create store
const store = configureStore({
  reducer: {
    colorModal: colorModalReducer,
  },
});

const DUMMY_COLORS: Color[] = [
  {
    id: "1",
    name: "Red",
    hexCode: "#FF0000",
    description: "Classic red color",
    status: "Active",
  },
  {
    id: "2",
    name: "Red",
    hexCode: "#FF0000",
    description: "Classic red color",
    status: "Active",
  },
  {
    id: "3",
    name: "Red",
    hexCode: "#FF0000",
    description: "Classic red color",
    status: "Active",
  },
  {
    id: "4",
    name: "Red",
    hexCode: "#FF0000",
    description: "Classic red color",
    status: "Active",
  },
  {
    id: "5",
    name: "Red",
    hexCode: "#FF0000",
    description: "Classic red color",
    status: "Active",
  },
];

function ColorsPageContent() {
  const dispatch = useDispatch();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Menu className="h-6 w-6" />
            <div className="flex items-center gap-2">
              <Palette className="h-6 w-6 text-teal-600" />
              <span className="text-xl font-semibold">Colors</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Richie</span>
            <User className="h-6 w-6" />
          </div>
        </div>
      </header>

      <div className="p-4 max-w-6xl mx-auto">
        {/* Stats Card */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-1">
                Total Colors
              </h2>
              <p className="text-3xl font-bold">{DUMMY_COLORS.length}</p>
            </div>
            <div className="bg-teal-100 p-3 rounded-lg">
              <Palette className="h-8 w-8 text-teal-600" />
            </div>
          </div>
        </div>

        {/* Add New Color Button */}
        <button
          onClick={() => dispatch(openAddModal())}
          className="w-full bg-teal-600 text-white py-3 px-4 rounded-lg hover:bg-teal-700 transition-colors mb-6 flex items-center justify-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Add new Color
        </button>

        {/* Colors List */}
        <div className="space-y-4 mb-6">
          {DUMMY_COLORS.map((color) => (
            <ColorCard key={color.id} color={color} />
          ))}
        </div>

        {/* Pagination */}
        <PaginationAdmin />
      </div>

      <ColorModal />
    </div>
  );
}

export default function ColorsPage() {
  return (
    <Provider store={store}>
      <ColorsPageContent />
    </Provider>
  );
}
