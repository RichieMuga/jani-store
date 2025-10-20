import type { Metadata } from "next";
import Navbar from "@/app/components/navbars/navbar";
import Footer from "@/app/components/footers/footer"
import WebNavbar from "@/app/components/navbars/webNavbar";

export const metadata: Metadata = {
  title: "Home | Jani store",
  description: "Shop the latest trends in Fashion, beauty, sports, shoes and health at Jani store. Enjoy unbeatable prices, fast shipping, and excellent customer service. Discover a wide range of high-quality products including shoes. Shop now and experience the best online shopping experience!",
};

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="lg:hidden">
        <Navbar />
      </div>
      <div className="hidden lg:block">
        <WebNavbar />
      </div>
      {children}
      <Footer />
    </>
  );
}