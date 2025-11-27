"use client";

import Link from "next/link"
import { MdMenu } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { toggleModal } from "@/lib/frontend/features/modals/mobileModalSlice"; // Import the action
import { RootState } from "@/lib/frontend/store"; // Import RootState type
import { menuLinks } from "@/app/utils/webNavbar-helper-links"; // Import menuLinks
import Sidebar from "@/app/common/sidebars/sidebar"; // Import the Sidebar component

export default function WebNavBarHelper() {
  const dispatch = useDispatch();
  const isModalOpen = useSelector((state: RootState) => state.mobileModal.isModalOpen); // Get modal state

  // Toggle modal when the menu icon is clicked
  const handleMenuClick = () => {
    dispatch(toggleModal());
  };

  return (
    <div className="lg:flex hidden flex gap-4 py-3 items-center bg-gray shadow-md mb-1 text-md justify-between px-6">
      {/* Left-aligned Menu */}
      <div
        className="flex items-center hover:text-underline hover:text-primaryGreen hover:cursor-pointer"
        onClick={handleMenuClick} // Trigger toggle action on click
      >
        <MdMenu size={24} />
        <span className="ml-2">Menu</span>
      </div>

      {/* Display Sidebar if modal is open */}
      {isModalOpen && <Sidebar />}

      {/* Center-aligned links (desktop view) */}
      <div className="flex items-center gap-8 mx-auto">
        {menuLinks.map((link, index) => (
          <Link key={index} href={link.href} className="hover:text-underline hover:text-primaryGreen flex items-center align-center gap-1">
            <span>{link.icon}</span>{link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
