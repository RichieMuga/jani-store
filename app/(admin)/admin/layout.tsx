import Navbar from "@/app/components/navbars/dashboard-mobile";
import Footer from "@/app/components/footers/footer-admin"

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar name="Dashboard" />
      <div className="px-4">{children}</div>
      <Footer/>
    </>
  );
}
