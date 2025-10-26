import { headers } from "next/headers";
import WebViewProductPage from "@/app/common/product/web-product-view";
import MobileProductView from "@/app/common/product/mobile-product-view";

export default async function ProductPage() {
  const headersList = await headers();
  const userAgent = headersList.get('user-agent') || "";
  const isMobileDevice = /Mobi|Android|iPhone|iPad|iPod|BlackBerry|Windows Phone|Opera Mini|IEMobile|Mobile/i.test(userAgent);
  
  return (
    <div>
      {isMobileDevice ? <MobileProductView /> : <WebViewProductPage />}
    </div>
  );
}