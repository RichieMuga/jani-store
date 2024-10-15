"use client";

import Link from "next/link";
import { HiChevronRight } from "react-icons/hi";

interface Category {
  label: string;
  href: string;
}

interface CategoryListProps {
  categories: Category[];
}

export default function CategoryList({ categories }: CategoryListProps) {
  return (
    <ul className="mt-2">
      {categories.map((category, index) => (
        <li key={index} className="flex justify-between items-center py-2 px-4 hover:bg-gray-100">
          <Link href={category.href} className="text-black hover:text-primaryGreen">
            {category.label}
          </Link>
          <HiChevronRight size={20} />
        </li>
      ))}
    </ul>
  );
}

