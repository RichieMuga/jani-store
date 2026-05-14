"use client";

import { FaEllipsisV, FaFolder, FaChevronRight } from "react-icons/fa";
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

  const isNested = (category.depth ?? 0) > 0;
  const hasChildren = (category.childCount ?? 0) > 0;

  return (
    <div
      className={`bg-white p-4 rounded-lg shadow-sm border transition-colors ${isNested ? "border-l-2 border-l-teal-300" : ""
        }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* Folder icon — filled for parents, outline-style for leaves */}
          <FaFolder
            className={`shrink-0 h-4 w-4 ${hasChildren ? "text-teal-600" : "text-gray-300"
              }`}
          />
          <h3 className="text-base font-semibold truncate">{category.name}</h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {category.itemCount} Items
          </span>

          {hasChildren && (
            <span className="bg-teal-100 text-teal-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {category.childCount} Sub
            </span>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-8 w-8 hover:bg-gray-100 hover:text-accent-foreground"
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

      {/* Description */}
      {category.description && (
        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
          {category.description}
        </p>
      )}

      {/* Footer row */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          ID: #{category.id} · {category.status}
        </span>
      </div>
    </div>
  );
}
