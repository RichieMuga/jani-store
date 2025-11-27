"use client";

import { MoreVertical } from "lucide-react";
import { useDispatch } from "react-redux";
import {
  openEditModal,
  openDeleteModal,
  type Size,
} from "@/lib/frontend/features/modals/sizeModalSlice";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SizeCardProps {
  size: Size;
}

export default function SizeCard({ size }: SizeCardProps) {
  const dispatch = useDispatch();

  const getStatusBadgeColor = (status: string) => {
    return status === "Active"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-800";
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">{size.name}</h3>
          {size.abbreviation && (
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
              {size.abbreviation}
            </span>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 hover:bg-gray-100 rounded">
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="Z-50">
            <DropdownMenuItem onClick={() => dispatch(openEditModal(size))}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => dispatch(openDeleteModal(size))}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className="text-sm text-gray-600 mb-2">
        {size.description || size.category}
      </p>

      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Category ID: #{size.id}</span>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(size.status)}`}
        >
          {size.status}
        </span>
      </div>
    </div>
  );
}
