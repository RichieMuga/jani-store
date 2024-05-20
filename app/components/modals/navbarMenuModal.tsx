"use client"

import { useContext } from "react";
import Image from "next/image";

import Logo from "@/public/jani_logo.svg";
import { IoClose } from "react-icons/io5";
import { ModalContext } from "@/app/context/modalContext/modalContext";

import { topCategories, accountLinks, credentialLinks } from "@/app/utils/navbarLinks";
import { ModalLinks } from "./modalLinks";

export default function NavbarMenuModal(){
    const { dispatch } = useContext(ModalContext);
    const toggleModal = () => {
        dispatch({ type: 'TOGGLE_MODAL' });
    };
    return (
        <section className="fixed mt-4 mx-4 insane-z-index w-11/12">
            <div className="bg-red-300 py-4 px-4 bg-gradient-to-b from-white to-gray">
                <div className="flex justify-between items-center">
                    <a href="/"><Image src={Logo} alt="Jani logo" /></a>
                    <button onClick={toggleModal}><IoClose size={30} className="mt-1" /></button>
                </div>
            </div>
            <div className="overflow-auto scroll-smooth insane-z-index bg-white">
                <ModalLinks title="Categories" linkArray={topCategories} />
                <ModalLinks title = "Account" linkArray={accountLinks} />
                <ModalLinks title = "Credentials" linkArray={credentialLinks} />
                <a href="/feedback" className="mx-4 text-primaryGreen my-6 text-xl">Feedback</a>
            </div>
        </section>
    );
};
