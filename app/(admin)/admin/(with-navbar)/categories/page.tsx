"use client";

import { cn } from "@/lib/utils";

import CategoryCard from "@/app/common/cards/categoryAdminCard";
import CategoryModals from "@/app/common/modals/categoryModal";
import { FaTag, FaPlus } from "react-icons/fa";
import { useDispatch } from "react-redux";
import {
  openAddModal,
  type Category,
} from "@/lib/frontend/features/modals/categoryModalSlice";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin";

const DUMMY_CATEGORIES: Category[] = [
  {
    id: "1",
    name: "Beverages",
    description: "Drinks and Refreshments",
    itemCount: 12,
    status: "Active",
  },
  {
    id: "2",
    name: "Snacks",
    description: "Quick bites and treats",
    itemCount: 25,
    status: "Active",
  },
  {
    id: "3",
    name: "Dairy & Eggs",
    description: "Milk, cheese, and eggs",
    itemCount: 8,
    status: "Active",
  },
  {
    id: "4",
    name: "Produce",
    description: "Fresh fruits and vegetables",
    itemCount: 41,
    status: "Active",
  },
];

export default function HomePage() {
  const dispatch = useDispatch();

  const handleOpenAddModal = () => {
    dispatch(openAddModal());
  };

  const baseButtonClasses =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 p-4 md:p-6">
        {/* Summary Card */}
        <div className="bg-white p-4 rounded-lg shadow-sm border mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">
              Total Categories
            </h2>
            <p className="text-2xl font-bold">4</p>
            <p className="text-sm text-gray-500">41 Total items</p>
          </div>
          <div className="bg-teal-100 p-3 rounded-full">
            <FaTag className="h-6 w-6 text-teal-700" />
          </div>
        </div>

        {/* Add New Category Button */}
        <div className="mb-6">
          <button
            className={cn(
              baseButtonClasses,
              "w-full py-3 bg-teal-700 text-white hover:bg-teal-800",
            )}
            onClick={handleOpenAddModal}
          >
            <FaPlus className="w-4 h-4 mr-2" /> Add new Category
          </button>
        </div>

        {/* Category List */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-6">
          {DUMMY_CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </main>

      {/* Modals */}
      <CategoryModals />
      {/* <PaginationAdmin /> */}
    </div>
  );
}
