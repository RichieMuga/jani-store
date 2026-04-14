"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function UpgradeAndRedirect() {
  const router = useRouter();

  useEffect(() => {
    const upgradeAndCheck = async () => {
      // 1️⃣ Upgrade role (idempotent)
      await fetch("/api/seller/upgrade-role", { method: "POST" }).catch(
        () => { },
      );

      // 2️⃣ Check stores and redirect
      try {
        const res = await fetch("/api/stores?page=1&limit=1");
        if (!res.ok) throw new Error("Failed to fetch stores");

        const data = await res.json();
        const hasStore = Array.isArray(data?.stores) && data.stores.length > 0;

        router.push(hasStore ? "/seller/dashboard" : "/seller/onboarding");
      } catch (error) {
        console.error("Store check failed:", error);
        router.push("/seller/onboarding");
      }
    };
    upgradeAndCheck();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen flex-col gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
      <p className="text-lg text-gray-700">Setting up the seller store...</p>
    </div>
  );
}
