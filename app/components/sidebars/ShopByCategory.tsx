"use client";

import Link from "next/link";

export default function ShopByCategory() {
  return (
    <div className="flex justify-between items-center p-4 border-b border-gray text-primaryGreen">
      <span className="text-md font-semibold">Shop by category</span>
      <Link href="/categories" className="text-primaryGreen hover:underline">
        See all {'>>'}
      </Link>
    </div>
  );
}

