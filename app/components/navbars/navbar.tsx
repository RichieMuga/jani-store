"use client"

import { useContext } from "react";
import Image from "next/image";
import { IoMenu } from "react-icons/io5";
import { usePathname } from 'next/navigation';

import Logo from "@/public/jani_logo.svg";
import NavbarMenuModal from "@/app/components/modals/navbarMenuModal";
import { ModalContext } from "@/app/context/modalContext/modalContext";
import { FaRegUser } from "react-icons/fa";
import { MdKeyboardArrowRight } from "react-icons/md";
import { MdOutlineShoppingCart } from "react-icons/md";
import SearchBar from "@/app/components/search/searchBar"

export default function Navbar() {
  const { state, dispatch } = useContext(ModalContext);
  const pathname = usePathname();

  const toggleModal = () => {
    dispatch({ type: "TOGGLE_MODAL" });
  }

  // Paths where the navbar should be hidden
  const hideNavbarPaths = ['/checkout', '/signup', '/auth', '/payment'];
  const shouldHideNavbar = hideNavbarPaths.some(path => pathname.startsWith(path));

  // Check if the current path starts with '/cart'
  const shouldShowSearchBar = !pathname.startsWith('/cart');

  if (shouldHideNavbar) {
    return null;
  }

  return (
    <nav className="shadow-md flex flex-col justify-between w-full">
      {state.isModalOpen && <NavbarMenuModal />}
      <div className="flex justify-around items-center">
        <div className="flex py-5">
          <div className="flex gap-4">
            <button onClick={toggleModal}>
              <IoMenu size={30} />
            </button>
            <Image src={Logo} alt="jani_logo" />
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
      {shouldShowSearchBar && <SearchBar />}
    </nav>
  );
}
