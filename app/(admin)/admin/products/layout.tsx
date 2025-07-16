import Navbar from "@/app/components/navbars/dashboard-mobile";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar name="Products" />
      <div className="px-4">{children}</div>
    </>
  );
}
