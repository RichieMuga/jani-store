"use client"

import { BsTwitter, BsFacebook, BsInstagram } from "react-icons/bs";
import { usePathname } from 'next/navigation';
import { animateScroll as scroll } from 'react-scroll'
import Image from "next/image";

import {
  getToKnowUslinks,
  quickLinks,
  letUsHelpYou,
  makeMoneyWithUs,
} from "@/app/utils/footerLinks";
import Logo from "@/public/whiteLogo.svg"

export default function Footer() {

  const pathname = usePathname();

  const handleBackTotop = () => {
    scroll.scrollToTop({
      smooth: true, // this value enables the smooth scrolling animation
    })
  }

  // Paths where the footer should be hidden
  const hideFooterPaths = ['/checkout', '/auth', '/signup','/payment'];
  const shouldHideFooter = hideFooterPaths.some(path => pathname.startsWith(path));

  if (shouldHideFooter) {
    return null;
  }


  return (
    <div className="bg-matteBlack border-t-2 border-orange text-white text-sm md:text-md">
      <button
        onClick={handleBackTotop}
        className="w-full h-10 bg-primaryBlue text-font-white border-t border-primaryOrange"
        type="submit"
      >
        Back to top
      </button>

      {/* newsletter section */}
      <section className="text-font-white ">
        <h4 className="text-center mt-4">NewsLetter</h4>
        <div className="flex gap-4 flex-col sm:flex-row justify-center items-center">
          <p className="py-4 mt-2 text-center">Subscribe to keep up with our great deals.</p>
          <section className="flex items-center justify-center gap-2 flex-col sm:flex-row">
            <input
              type="text"
              className="py-2 px-4"
              placeholder="Your Email"
            />
            <button
              className="bg-primaryOrange w-32 px-4 py-2 rounded-md text-font-white"
              type="submit"
            >
              Subscribe
            </button>
          </section>
        </div>
      </section>

      {/* links section */}
      <section className="mt-6 flex flex-col md:flex-row justify-center gap-8 md:gap-32 px-8 md:px-8 py-8">
        <div className="text-font-white">
          <h4 className="text-semibold mb-2 underline">Get to know us</h4>
          {getToKnowUslinks.map((individualLinks) => (
            <div key={individualLinks.id}>
              <p className="hover:underline hover:cursor-pointer hover:text-dim-grey">
                {individualLinks.text}
              </p>
            </div>
          ))}
        </div>
        <div className="text-font-white">
          <h4 className="text-semibold mb-2 underline">Quick Links</h4>
          {quickLinks.map((individualLinks) => (
            <div key={individualLinks.id}>
              <p className="hover:underline hover:cursor-pointer hover:text-dim-grey">
                {individualLinks.text}
              </p>
            </div>
          ))}
        </div>
        <div className="text-font-white">
          <h4 className="text-semibold mb-2 underline">Make money with us</h4>
          {makeMoneyWithUs.map((individualLinks) => (
            <div key={individualLinks.id}>
              <p className="hover:underline hover:cursor-pointer hover:text-dim-grey">
                {individualLinks.text}
              </p>
            </div>
          ))}
        </div>
        <div className="text-font-white">
          <h4 className="text-semibold mb-2 underline">Let us help you</h4>
          {letUsHelpYou.map((individualLinks) => (
            <div key={individualLinks.id}>
              <p className="hover:underline hover:cursor-pointer hover:text-dim-grey">
                {individualLinks.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* socials section */}
      <section className="flex justify-center items-center gap-6">
        <BsTwitter size={22} color="#ffffff" />
        <BsFacebook size={22} color="#ffffff" />
        <BsInstagram size={22} color="#ffffff" />
      </section>

      {/* final footer section */}
      <section className="flex justify-center items-center mt-8 gap-2">
        <Image alt="Jani Store" src={Logo}></Image>
        <p className="text-xs"> © 2024 jani.com</p>
      </section>
    </div>
  );
}
