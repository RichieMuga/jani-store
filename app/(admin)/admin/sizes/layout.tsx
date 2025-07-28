import Navbar from "@/app/components/navbars/dashboard-mobile";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar name="Sizes" />
      <div className="px-4">{children}</div>
    </>
  );
}
