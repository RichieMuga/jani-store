"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function UpgradeAndRedirect() {
  const router = useRouter();

  useEffect(() => {
    const redirect = async () => {
      router.push("/admin/dashboard");
    };
    redirect();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen flex-col gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
      <p className="text-lg text-gray-700">Checking a few things...</p>
    </div>
  );
}
