import { headers } from "next/headers";
import WebViewProductPage from "@/app/components/product/web-product-view";
import MobileProductView from "@/app/components/product/mobile-product-view";

export default async function ProductPage() {
  const userAgent = (await headers()).get('user-agent') || "";
  const isMobileDevice = /Mobi|Android|iPhone|iPad|iPod|BlackBerry|Windows Phone|Opera Mini|IEMobile|Mobile/i.test(userAgent);

  return (
    <div>
      {isMobileDevice ? <MobileProductView /> : <WebViewProductPage />}
    </div>
  );
}
