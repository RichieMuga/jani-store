"use client"

import { useContext } from "react";
import Image from "next/image";
import { IoMenu } from "react-icons/io5";

import Logo from "@/public/jani_logo.svg";
import NavbarMenuModal from "@/app/components/modals/navbarMenuModal";
import { ModalContext } from "@/app/context/modalContext/modalContext";
import { FaRegUser } from "react-icons/fa";
import { MdKeyboardArrowRight } from "react-icons/md";
import { MdOutlineShoppingCart } from "react-icons/md";


export default function Navbar() {
  const { state, dispatch } = useContext(ModalContext);

  const toggleModal = () => {
    dispatch({ type: "TOGGLE_MODAL" });
  }

  return (
    <nav className="shadow-md flex flex-col justify-between w-full">
      {state.isModalOpen && <NavbarMenuModal />}
      <div className="flex justify-around items-center">
        <div className="flex py-5">
          <div className ="flex gap-4">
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
            <FaRegUser size={25}/> 
          </a>
          <div>
            <a href="/cart">
              <MdOutlineShoppingCart size={28} />
            </a>
          </div>
        </div>
      </div>
      <div className="h-px bg-gray"/>
      <div className="flex justify-center w-11/12 py-2">
        <a href="/search" className="flex">
          <input
            type="text"
            placeholder="Search for products..."
            className="w-11/12 border-2 border-primaryGreen rounded-s-md p-3 text-sm placeholder-black placeholder-opacity-60 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
          />
          <button className="bg-primaryGreen text-white p-3 rounded-e-md" >Search</button>
        </a>
      </div>
    </nav>
  );
}
