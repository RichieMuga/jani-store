import Navbar from "@/app/common/navbars/dashboard-mobile";
import Footer from "@/app/common/footers/footer-admin"

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar name="Dashboard" />
      <div className="px-4">{children}</div>
    </>
  );
}
