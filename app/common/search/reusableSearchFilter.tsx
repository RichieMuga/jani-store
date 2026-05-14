"use client";

import { IoMdArrowDropdown } from "react-icons/io";
import { IoMdClose } from "react-icons/io";
import { useDispatch } from "react-redux";
import { ReactNode, KeyboardEvent } from "react";
import { toggleFilterModal } from "@/lib/frontend/features/modals/filterModalSlice";

type SearchFilterComponentProps = {
  /** Input placeholder text */
  placeholder: string;

  /** Filter modal rendered next to the bar */
  filterModal?: ReactNode;

  /** Controlled value — parent owns this string */
  value: string;

  /** Called on every keystroke; parent is responsible for debounce */
  onChange: (query: string) => void;

  /** Called when user explicitly submits via Enter or the Search button */
  onSubmit?: (query: string) => void;

  /** Hide the Filter button entirely when not needed. Default: true */
  showFilter?: boolean;

  /** Extra Tailwind classes for the outer wrapper div */
  className?: string;
};

export default function ReusableSearchFilterComponent({
  placeholder,
  filterModal,
  value,
  onChange,
  onSubmit,
  showFilter = true,
  className = "",
}: SearchFilterComponentProps) {
  const dispatch = useDispatch();

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") onSubmit?.(value);
  };

  return (
    <>
      <div className="h-px bg-gray-200" />
      <div className={`flex justify-center py-2 ${className}`}>
        <div className="flex w-full max-w-xl">
          {/* Filter toggle — hidden when showFilter=false */}
          {showFilter && (
            <button
              type="button"
              className="bg-primaryOrange flex items-center justify-center gap-1 px-2 py-1 rounded-s-md shrink-0"
              onClick={() => dispatch(toggleFilterModal())}
              aria-label="Open filters"
            >
              <IoMdArrowDropdown />
              <span className="text-sm">Filter</span>
            </button>
          )}

          {/* Text input with inline clear button */}
          <div className="relative flex-1">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className={[
                "w-full border-y-2 border-l-2 border-primaryGreen p-3 text-sm",
                "placeholder-black placeholder-opacity-60",
                "focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent",
                !showFilter ? "rounded-s-md" : "",
              ].join(" ")}
            />
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <IoMdClose className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Submit button */}
          <button
            type="button"
            className="bg-primaryGreen text-white px-4 py-3 text-sm rounded-e-md shrink-0 hover:opacity-90 transition-opacity"
            onClick={() => onSubmit?.(value)}
          >
            Search
          </button>
        </div>

        {filterModal}
      </div>
    </>
  );
}
