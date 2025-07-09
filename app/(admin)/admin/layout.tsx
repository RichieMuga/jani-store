import Footer from "@/app/components/footers/footer-admin"

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div>{children}</div>
      <Footer/>
    </>
  );
}
