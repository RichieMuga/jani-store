import Navbar from "@/app/common/navbars/seller-navbar";
import { SellerLoginModal } from "@/app/common/modals/loginModalSellerPrompt";

export default function WithNavbarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <SellerLoginModal />
      <main className="flex-grow px-4">{children}</main>
    </div>
  );
}
