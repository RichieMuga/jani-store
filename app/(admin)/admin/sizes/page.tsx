"use client"

import { useState } from "react"
import { Provider, useDispatch } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import { Plus, Tag, Menu, User } from "lucide-react"
import SizeCard from "@/app/components/cards/sizeAdminCard"
import SizeModal from "@/app/components/modals/sizeModal"
import sizeModalReducer, { openAddModal, type Size } from "@/app/lib/features/modals/sizeModalSlice"

// Create store
const store = configureStore({
  reducer: {
    sizeModal: sizeModalReducer,
  },
})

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
]

function SizesPageContent() {
  const dispatch = useDispatch()
  const [currentPage, setCurrentPage] = useState(1)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Menu className="h-6 w-6" />
            <div className="flex items-center gap-2">
              <Tag className="h-6 w-6 text-teal-600" />
              <span className="text-xl font-semibold">Sizes</span>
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
              <h2 className="text-lg font-semibold text-gray-700 mb-1">Total Sizes</h2>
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
        <div className="flex items-center justify-center gap-2">
          <button className="px-3 py-2 text-gray-500 hover:text-gray-700">Prev</button>
          <button className="px-3 py-2 bg-teal-600 text-white rounded">1</button>
          <button className="px-3 py-2 text-gray-500 hover:text-gray-700">2</button>
          <button className="px-3 py-2 text-gray-500 hover:text-gray-700">3</button>
          <span className="px-3 py-2 text-gray-500">...</span>
          <button className="px-3 py-2 text-gray-500 hover:text-gray-700">10</button>
          <button className="px-3 py-2 text-gray-500 hover:text-gray-700">Next</button>
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-4 border-t border-gray-200 flex items-center justify-between text-sm text-gray-500">
          <span>janitechnologies ©</span>
          <span>v1.0.0</span>
        </footer>
      </div>

      <SizeModal />
    </div>
  )
}

export default function SizesPage() {
  return (
    <Provider store={store}>
      <SizesPageContent />
    </Provider>
  )
}

