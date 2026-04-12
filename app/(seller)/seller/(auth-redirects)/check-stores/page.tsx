"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function CheckStoresRedirect() {
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const checkAndRedirect = async () => {
      try {
        const res = await fetch("/api/stores?page=1&limit=1");
        const data = await res.json();
        const storeCount = data?.data?.length || 0;

        if (storeCount > 0) {
          router.push("/seller/dashboard");
        } else {
          router.push("/seller/onboarding");
        }
      } catch {
        router.push("/seller/onboarding");
      }
    };
    checkAndRedirect();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen flex-col gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
      <p className="text-lg text-gray-700">Checking your store...</p>
    </div>
  );
}
