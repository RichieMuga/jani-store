"use client";

import { useDispatch, useSelector } from "react-redux";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { IoMenu } from "react-icons/io5";
import { FaRegUser } from "react-icons/fa";
import { MdKeyboardArrowRight, MdOutlineShoppingCart } from "react-icons/md";
import Logo from "@/public/jani_logo_no_name.svg";
import NavbarMenuModal from "@/app/components/modals/navbarMenuModal";
import type { RootState } from "@/app/lib/store";
import { toggleModal } from "@/app/lib/features/modals/mobileModalSlice";

interface NavbarProps {
  name?: string; // Optional prop for page name
}

export default function Navbar({ name }: NavbarProps) {
  const dispatch = useDispatch();
  const isModalOpen = useSelector(
    (state: RootState) => state.mobileModal.isModalOpen,
  );
  const pathname = usePathname();

  const handleToggleModal = () => {
    dispatch(toggleModal());
  };

  // Paths where the navbar should be hidden
  const hideNavbarPaths = ["/checkout", "/signup", "/auth", "/payment"];
  const shouldHideNavbar = hideNavbarPaths.some((path) =>
    pathname.startsWith(path),
  );

  if (shouldHideNavbar) {
    return null;
  }

  return (
    <nav className="shadow-md flex flex-col justify-between w-full">
      {isModalOpen && <NavbarMenuModal />}

      <div className="flex justify-around items-center">
        <div className="flex py-5">
          <div className="flex gap-4 items-center">
            <button onClick={handleToggleModal}>
              <IoMenu size={30} />
            </button>
            <Image src={Logo || "/placeholder.svg"} alt="jani_logo" />
            {name && (
              <span className="text-lg font-medium text-gray-900 mr-4">
                {name}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <a className="flex" href="/login">
            <span className="mt-1 text-sm">Sign in</span>
            <MdKeyboardArrowRight className="mt-1" size={20} />
            <FaRegUser size={25} />
          </a>
        </div>
      </div>
    </nav>
  );
}
