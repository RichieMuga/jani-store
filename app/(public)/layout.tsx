import type { Metadata } from "next";
import Navbar from "@/app/common/navbars/navbar";
import Footer from "@/app/common/footers/footer"
import WebNavbar from "@/app/common/navbars/webNavbar";
import { Toaster } from "@/components/ui/toaster"
import { LoginModal } from "@/app/common/modals/loginModalPrompt";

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
      <Toaster />
      <LoginModal/>
      {children}
      <Footer />
    </>
  );
}
