"use client";

import { useDispatch, useSelector } from "react-redux";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { IoMenu } from "react-icons/io5";
import { FaRegUser } from "react-icons/fa";
import { MdKeyboardArrowRight, MdOutlineShoppingCart } from "react-icons/md";

import Logo from "@/public/jani_logo.svg";
import NavbarMenuModal from "@/app/common/modals/navbarMenuModal";
import { RootState } from "@/lib/frontend/store";
import { toggleModal } from "@/lib/frontend/features/modals/mobileModalSlice";
import MobileSearchBarComponent from "@/app/common/search/mobileSearchBar";
import Link from "next/link";

export default function Navbar() {
  const dispatch = useDispatch();
  const isModalOpen = useSelector(
    (state: RootState) => state.mobileModal.isModalOpen,
  ); // Get modal state from Redux
  const pathname = usePathname();

  const handleToggleModal = () => {
    dispatch(toggleModal()); // Dispatch the toggle action to open/close the modal
  };

  // Paths where the navbar should be hidden
  const hideNavbarPaths = ["/checkout", "/signup", "/auth", "/payment"];
  const shouldHideNavbar = hideNavbarPaths.some((path) =>
    pathname.startsWith(path),
  );

  // Check if the current path starts with '/cart'
  const shouldShowSearchBar = !pathname.startsWith("/cart");

  if (shouldHideNavbar) {
    return null;
  }

  return (
    <nav className="shadow-md flex flex-col justify-between w-full">
      {isModalOpen && <NavbarMenuModal />}
      <div className="flex justify-around items-center">
        <div className="flex py-5">
          <div className="flex gap-4">
            <button onClick={handleToggleModal}>
              <IoMenu size={30} />
            </button>
            <Link href={"/"}>
              <Image src={Logo} alt="jani_logo" />
            </Link>
          </div>
        </div>
        <div className="flex gap-2">
          <a className="flex" href="/login">
            <span className="mt-1 text-sm">Sign in</span>
            <MdKeyboardArrowRight className="mt-1" size={20} />
            <FaRegUser size={25} />
          </a>
          <div>
            <a href="/cart/1">
              <MdOutlineShoppingCart size={28} />
            </a>
          </div>
        </div>
      </div>
      {shouldShowSearchBar && <MobileSearchBarComponent />}
    </nav>
  );
}
