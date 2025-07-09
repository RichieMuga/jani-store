import Navbar from "@/app/components/navbars/dashboard-mobile";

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
