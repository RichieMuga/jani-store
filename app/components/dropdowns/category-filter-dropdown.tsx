"use client";
import { FaAngleDown } from "react-icons/fa";
import { categories } from "@/app/utils/web-filter-categories";
import { useAppDispatch, useAppSelector } from '@/app/lib/hooks/hook';
import { toggleDropdown, setCategory } from '@/app/lib/features/dropdowns/categoryFilterSlice';

import type { JSX } from "react";

export default function CategoryFilter(): JSX.Element {
  const dispatch = useAppDispatch();
  const { isOpen, selectedCategory } = useAppSelector(state => state.category);

  const handleCategorySelect = (category: string) => {
    dispatch(setCategory(category));
    // Here you would typically call a function to filter the products based on the selected category
    console.log(`Filtering by: ${category}`);
  };

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => dispatch(toggleDropdown())}
        className="flex items-center justify-between w-20 px-4 py-4 text-sm font-medium text-black bg-[#F58E47] rounded-md hover:bg-[#F47E37] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#F58E47]"
      >
        {selectedCategory === "All" ? "Filter" : selectedCategory}
        <FaAngleDown className="w-5 h-5 ml-2" />
      </button>
      {isOpen && (
        <div className="absolute right-0 w-40 mt-2 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategorySelect(category)}
                className="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                role="menuitem"
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}