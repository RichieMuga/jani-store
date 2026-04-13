import Navbar from "@/app/common/navbars/seller-navbar";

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
