import Navbar from "@/app/common/navbars/seller-navbar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar name="Orders" />
      <div className="px-4">{children}</div>
    </>
  );
}
