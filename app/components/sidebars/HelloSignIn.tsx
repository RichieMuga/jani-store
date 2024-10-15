"use client";

import Link from "next/link";

export default function HelloSignIn() {
  return (
    <div className="bg-gradient-to-b from-[#ffffff] to-[#E9E9E9] border-t border-b border-[#00575D] p-4">
      <span className="text-lg font-medium">
        Hello,{" "}
        <Link href="/sign-in" className="text-primaryGreen hover:underline">
          Sign in
        </Link>
      </span>
    </div>
  );
}

