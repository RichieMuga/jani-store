"use client";

import { useDispatch, useSelector } from "react-redux";
import Image from "next/image";
import Link from "next/link"
import { IoClose } from "react-icons/io5";

import Logo from "@/public/jani_logo.svg";
import { RootState } from "@/lib/frontend/store"; 
import { toggleModal } from "@/lib/frontend/features/modals/mobileModalSlice";
import { topCategories, accountLinks, credentialLinks } from "@/app/utils/navbarLinks";
import { ModalLinks } from "@/app/common/modals/modalLinks";

export default function NavbarMenuModal() {
  const dispatch = useDispatch();
  const isModalOpen = useSelector((state: RootState) => state.mobileModal.isModalOpen); // Get modal state from Redux

  const handleToggleModal = () => {
    dispatch(toggleModal()); // Dispatch toggle action to close/open modal
  };

  if (!isModalOpen) return null; // Render nothing if the modal is not open

  return (
    <section className="fixed inset-0 z-50 flex justify-center items-start bg-black/40 text-sm md:text-md">
      <div className="fixed mt-4 mx-4 insane-z-index w-11/12">
        <div className="bg-red-300 py-4 px-4 bg-gradient-to-b from-white to-gray">
          <div className="flex justify-between items-center">
            <a href="/"><Image src={Logo} alt="Jani logo" /></a>
            <button onClick={handleToggleModal}>
              <IoClose size={30} className="mt-1" />
            </button>
          </div>
        </div>
        <div className="scroll-smooth bg-white h-[60vh] overflow-y-auto">
          <ModalLinks title="Categories" linkArray={topCategories} />
          <ModalLinks title="Account" linkArray={accountLinks} />
          <ModalLinks title="Credentials" linkArray={credentialLinks} />
          <Link href="/feedback" className="mx-4 text-primaryGreen my-6 text-xl">
            Feedback
          </Link>
        </div>
      </div>
    </section>
  );
}

