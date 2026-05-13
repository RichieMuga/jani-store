import Navbar from "@/app/common/navbars/seller-navbar";
import { AdminLoginModal } from "@/app/common/modals/loginModalAdminPrompt";

export default function WithNavbarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <AdminLoginModal />
      <main className="flex-grow px-4">{children}</main>
    </div>
  );
}
