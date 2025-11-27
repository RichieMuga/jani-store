import type { Metadata } from "next";
import { Poppins } from "next/font/google";

import StoreProvider from '@/lib/frontend/StoreProvider'
import "@/app/globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ['400', '600', '700'] });

export const metadata: Metadata = {
  title: "Home | Jani store",
  description: "Shop the latest trends in Fashion, beauty, sports, shoes and health at Jani store. Enjoy unbeatable prices, fast shipping, and excellent customer service. Discover a wide range of high-quality products including shoes. Shop now and experience the best online shopping experience!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        <StoreProvider>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
