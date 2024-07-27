import type { Metadata } from "next";
import { Poppins } from "next/font/google";

import "@/app/globals.css";
import { ModalProvider } from "@/app/context/modalContext/modalContext";
import { DropdownProvider } from "./context/dropdownContext/dropdownProvider";
import Navbar from "@/app/components/navbars/navbar";
import Footer from "@/app/components/footers/footer"

const poppins = Poppins({ subsets: ["latin"], weight:['400','600','700'] });

export const metadata: Metadata = {
  title: "Home | Jani store",
  description: "Shop the latest trends in Fashion, beauty, sports, shoes and helth at Jani store. Enjoy unbeatable prices, fast shipping, and excellent customer service. Discover a wide range of high-quality products including shoes. Shop now and experience the best online shopping experience! ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        <ModalProvider>
          <Navbar/>
          <DropdownProvider>
          {children}
          </DropdownProvider>
          <Footer/>
        </ModalProvider>
      </body>
    </html>
  );
}
