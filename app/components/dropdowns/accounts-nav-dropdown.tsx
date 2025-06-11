"use client";
import { useDispatch, useSelector } from 'react-redux'
import { toggleDropdown } from '@/app/lib/features/dropdowns/accountsSlice'
import { FaAngleDown, FaUser, FaShoppingBag, FaEnvelope, FaHeart, FaTicketAlt, FaSignOutAlt } from "react-icons/fa"
import { IconType } from 'react-icons'
import { FaRegUser } from "react-icons/fa";

import type { JSX } from "react";

interface AccountOption {
  name: string;
  icon: IconType;
}

interface RootState {
  account: {
    isOpen: boolean;
  }
}

const accountOptions: AccountOption[] = [
  { name: "My Account", icon: FaUser },
  { name: "Orders", icon: FaShoppingBag },
  { name: "Inbox", icon: FaEnvelope },
  { name: "Saved Items", icon: FaHeart },
  { name: "Coupons", icon: FaTicketAlt },
]

export default function AccountDropdown(): JSX.Element {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.account.isOpen)

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => dispatch(toggleDropdown())}
        className="flex items-center text-black justify-between pl-1 pr-4 py-2 text-sm font-medium bg-transparent rounded-md hover:text-secondaryOrange"
      >
      <FaRegUser size={30} className='pr-2' />
        Account
        <FaAngleDown className="w-5 h-5 ml-2" />
      </button>
      {isOpen && (
        <div className="absolute right-0 w-48 mt-2 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
            {accountOptions.map((option) => (
              <button
                key={option.name}
                className="flex items-center w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                role="menuitem"
              >
                <option.icon className="w-5 h-5 mr-3" />
                {option.name}
              </button>
            ))}
            <div className="border-t border-gray-200 mt-1 pt-1">
              <button
                className="flex items-center w-full px-4 py-2 text-sm text-left text-red-600 hover:bg-gray-100 hover:text-red-700"
                role="menuitem"
              >
                <FaSignOutAlt className="w-5 h-5 mr-3" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
