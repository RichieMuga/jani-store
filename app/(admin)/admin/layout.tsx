import type { Metadata } from "next";
import Footer from "@/app/components/footers/footer-admin";

export const metadata: Metadata = {
  title: "Admin | Jani Store",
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