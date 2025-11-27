"use client";

import { FaEllipsisV } from "react-icons/fa";
import { useDispatch } from "react-redux";
import {
  openEditModal,
  openDeleteModal,
  type Category,
} from "@/lib/frontend/features/modals/categoryModalSlice";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const dispatch = useDispatch();

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold">{category.name}</h3>
        <div className="flex items-center gap-2">
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {category.itemCount} Items
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-8 w-8 hover:bg-gray-100 hover:text-accent-foreground"
                aria-label="Category actions"
              >
                <FaEllipsisV className="h-4 w-4" />
                <span className="sr-only">Category actions</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="z-50">
              <DropdownMenuItem
                onClick={() => dispatch(openEditModal(category))}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => dispatch(openDeleteModal(category))}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-2">{category.description}</p>
      <div className="text-xs text-gray-500">
        <span>Category ID: #{category.id}</span> •{" "}
        <span>{category.status}</span>
      </div>
    </div>
  );
}
