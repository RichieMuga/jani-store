"use client"

import { useContext } from "react";
import Image from "next/image";
import { IoMenu } from "react-icons/io5";

import Logo from "@/public/jani_logo.svg";
import NavbarMenuModal from "@/app/components/modals/navbarMenuModal";
import { ModalContext } from "@/app/context/modalContext/modalContext";
import { FaUser } from "react-icons/fa";
import { MdKeyboardArrowRight } from "react-icons/md";
import { MdOutlineShoppingCart } from "react-icons/md";


export default function Navbar() {
  const { state, dispatch } = useContext(ModalContext);

  const toggleModal = () => {
    dispatch({ type: "TOGGLE_MODAL" });
  }

  return (
    <>
      {state.isModalOpen && <NavbarMenuModal />}
      <nav className="shadow-md flex justify-around items-center">
        <div className="flex px-9 py-5">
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
            <FaUser size={25}/> 
          </a>
          <div>
            <a href="/cart">
              <MdOutlineShoppingCart size={28} />
            </a>
          </div>
        </div>
      </nav>
    </>
  );
}
