"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Edit2, Trash2 } from "lucide-react"
import { useAppDispatch } from "@/lib/frontend/hooks/hook"
import { openEditModal, openDeleteModal } from "@/lib/frontend/features/modals/promoModalSlice"

interface PromoCardProps {
  promo: {
    id: string
    name: string
    code: string
    type: string
    discountAmount: string
    usageLimit: number
    status: "active" | "inactive"
    startDate: string
    endDate: string
  }
  isSelected?: boolean
  onSelect?: (id: string) => void
}

export function PromoCard({ promo, isSelected, onSelect }: PromoCardProps) {
  const dispatch = useAppDispatch()

  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <Checkbox checked={isSelected} onCheckedChange={() => onSelect?.(promo.id)} className="mt-1" />
          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-gray-900">{promo.name}</h3>
              <Checkbox checked={isSelected} onCheckedChange={() => onSelect?.(promo.id)} />
            </div>

            <div className="space-y-2 mb-4 text-sm">
              <p className="text-gray-600">
                <span className="font-medium">Code:</span> <span className="text-gray-500">{promo.code}</span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Type:</span> <span className="text-gray-500">{promo.type}</span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Discount amount:</span>{" "}
                <span className="text-gray-500">{promo.discountAmount}</span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Usage limit:</span>{" "}
                <span className="text-gray-500">{promo.usageLimit}</span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Status:</span>{" "}
                <Badge className="ml-2 bg-[#C6F6D5] text-primaryGreen hover:bg-[#C6F6D5]">{promo.status}</Badge>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Start date:</span>{" "}
                <span className="text-gray-500">{promo.startDate}</span>
              </p>
              <p className="text-gray-600">
                <span className="font-medium">End date:</span> <span className="text-gray-500">{promo.endDate}</span>
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-primaryGreen text-primaryGreen hover:bg-[#C6F6D5] bg-transparent"
                onClick={() => dispatch(openEditModal(promo))}
              >
                <Edit2 className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-red text-red hover:bg-red/10 bg-transparent"
                onClick={() => dispatch(openDeleteModal(promo))}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
