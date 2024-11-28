import { isMobile } from "react-device-detect";

import WebViewProductPage from "@/app/components/product/web-product-view";
import MobileProductView from "@/app/components/product/mobile-product-view";

export default function ProductPage() {
  return <div>{isMobile ? <MobileProductView /> : <WebViewProductPage />}</div>;
}
