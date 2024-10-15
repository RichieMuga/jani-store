"use client";

import { MdClose } from "react-icons/md";
import { useDispatch } from "react-redux";
import Link from "next/link";

import { toggleModal } from "@/app/lib/features/modals/mobileModalSlice";
import HelloSignIn from "@/app/components/sidebars/HelloSignIn";
import ShopByCategory from "@/app/components/sidebars/ShopByCategory";
import CategoryList from "@/app/components/sidebars/CategoryList";
import { categories } from "@/app/utils/sidebarLinks";
import { ModalLinks } from "@/app/components/modals/modalLinks";
import { accountLinks } from "@/app/utils/navbarLinks";
import CustomerCare from "@/app/components/sidebars/CustomerCare";

export default function Sidebar() {
  const dispatch = useDispatch();

  // Handle close modal
  const handleCloseClick = () => {
    dispatch(toggleModal());
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Sidebar */}
      <div className="relative w-96 h-full bg-white shadow-xl transition-transform transform translate-x-0 z-50 overflow-y-auto">
        {/* Hello, Sign in Section */}
        <HelloSignIn />

        {/* Shop by Category Section */}
        <ShopByCategory />

        {/* Category Links */}
        <CategoryList categories={categories} />

        {/* Account section */}
        <ModalLinks title="Account" linkArray={accountLinks} />

        {/* Customer Care */}
        <CustomerCare />

        <div className="flex flex-col gap-4 my-4">
        {/* Feedback */}
        <Link href="/feedback" className="hover:text-primaryGreen hover:underline ml-4">Feedback</Link>

        {/* Account Settings */}
        <Link href="/account-settings" className="hover:text-primaryGreen hover:underline ml-4">Account Settings</Link>
        </div>
      </div>

      {/* Overlay */}
      <div
        className="flex-grow bg-black opacity-50"
        onClick={handleCloseClick}
      ></div>

      {/* Close Icon outside of Sidebar */}
      <button
        className="absolute top-4 left-96 text-gray-600 hover:text-black z-50"
        onClick={handleCloseClick}
      >
        <MdClose size={28} color={'#ffffff'} />
      </button>
    </div>
  );
}
