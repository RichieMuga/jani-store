"use client";

import { IoMdArrowDropdown } from "react-icons/io";
import { useDispatch } from "react-redux";
import { ReactNode } from "react";

import { toggleFilterModal } from "@/lib/frontend/features/modals/filterModalSlice";
import FilterOrderModal from "@/app/common/modals/filterOrderModal";

type SearchFilterComponentProps = {
  placeholder: string;
  filterModal: ReactNode;
};

export default function SearchFilterComponent({
  placeholder,
  filterModal,
}: SearchFilterComponentProps) {
  const dispatch = useDispatch();

  const handleFilterModal = () => {
    dispatch(toggleFilterModal());
  };

  return (
    <>
      {/* Search component with filter modal*/}
      <div className="h-px bg-gray" />
      <div className="flex justify-center py-2 text-m">
        <div className="flex">
          <button
            className="bg-primaryOrange flex items-center justify-center gap-1 px-2 py-1 rounded-md"
            onClick={handleFilterModal}
          >
            <IoMdArrowDropdown />
            <span className="text-sm">Filter</span>
          </button>
          <input
            type="text"
            placeholder={placeholder}
            className="w-11/12 border-2 border-primaryGreen rounded-s-md p-3 text-sm placeholder-black placeholder-opacity-60 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
          />
          <button className="bg-primaryGreen text-white p-3 text-sm rounded-e-md">
            Search
          </button>
        </div>

        {/* Filter Modal */}
        {filterModal}
      </div>
    </>
  );
}
