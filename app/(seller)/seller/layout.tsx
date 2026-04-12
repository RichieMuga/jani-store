import type { Metadata } from "next";
import Footer from "@/app/common/footers/footer-admin";

export const metadata: Metadata = {
  title: "Seller | Jani Store",
  description: "Admin dashboard for Jani Store",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col mt-4">
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
