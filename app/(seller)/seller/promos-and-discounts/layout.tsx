import Navbar from "@/app/common/navbars/seller-navbar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar name="Promos and Discounts" />
      <div className="px-4">{children}</div>
    </>
  );
}
