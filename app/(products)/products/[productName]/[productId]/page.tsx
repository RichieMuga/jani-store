"use client"

import { useQuery } from "@tanstack/react-query";
import { isMobile } from "react-device-detect";

import WebViewProductPage from "@/app/components/product/web-product-view";
import MobileProductView from "@/app/components/product/mobile-product-view";

const detectDevice = async () => {
  // Simulate asynchronous detection for compatibility
  return isMobile;
};

export default function ProductPage() {
  const { data: isMobileDevice, isLoading } = useQuery({
    queryKey: ["detectDevice"],
    queryFn: detectDevice,
    staleTime: Infinity, // Ensure the query result remains fresh
    // `cacheTime` might be unnecessary; default behavior caches indefinitely
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      {isMobileDevice ? <MobileProductView /> : <WebViewProductPage />}
    </div>
  );
}

