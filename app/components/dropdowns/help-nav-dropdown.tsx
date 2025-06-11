"use client";
import { FaAngleDown } from "react-icons/fa";
import { useAppDispatch, useAppSelector } from '@/app/lib/hooks/hook';
import { toggleDropdown } from '@/app/lib/features/dropdowns/helpSlice';
import { IoMdHelpCircleOutline } from "react-icons/io";

import type { JSX } from "react";

interface HelpOption {
  name: string;
}

const helpOptions: HelpOption[] = [
  { name: "Place Your Order" },
  { name: "Track Your Order" },
  { name: "Cancellation" },
  { name: "Returns & Refunds" },
];

export default function HelpDropdown(): JSX.Element {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state)=> state.help.isOpen);

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => dispatch(toggleDropdown())}
        className="flex items-center text-black justify-between px-4 py-2 text-sm font-medium bg-transparent rounded-md hover:text-secondaryOrange"
      >
        <IoMdHelpCircleOutline size={40} className="pr-2" />
        Help
        <FaAngleDown className="w-5 h-5 ml-2" />
      </button>
      {isOpen && (
        <div className="absolute right-0 w-48 mt-2 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
            {helpOptions.map((option) => (
              <button
                key={option.name}
                className="flex items-center w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                role="menuitem"
              >
                {option.name}
              </button>
            ))}
            <div className="border-t border-gray-200 mt-1 pt-1">
              <button
                className="flex items-center w-full px-4 py-2 text-sm text-left text-blue-600 hover:bg-gray-100 hover:text-blue-700"
                role="menuitem"
              >
                Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
