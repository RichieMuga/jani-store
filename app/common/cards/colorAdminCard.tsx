"use client"

import { MoreVertical } from "lucide-react"
import { useDispatch } from "react-redux"
import { openEditModal, openDeleteModal, type Color } from "@/lib/frontend/features/modals/colorModalSlice"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface ColorCardProps {
  color: Color
}

export default function ColorCard({ color }: ColorCardProps) {
  const dispatch = useDispatch()

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded border border-gray-200" style={{ backgroundColor: color.hexCode }} />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold">{color.name}</h3>
              <span className="text-sm text-gray-600">•</span>
              <span className="text-sm font-mono text-gray-600">{color.hexCode}</span>
            </div>
            <p className="text-sm text-gray-500">{color.description}</p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 hover:bg-gray-100 rounded">
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="z-50">
            <DropdownMenuItem onClick={() => dispatch(openEditModal(color))}>Edit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => dispatch(openDeleteModal(color))}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

