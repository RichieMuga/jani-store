import Navbar from "@/app/common/navbars/dashboard-mobile";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar name="Store Settings" />
      <div className="px-4">{children}</div>
    </>
  );
}
