"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/app/common/cards/adminPromoStatsCard"
import { PromoCard } from "@/app/common/cards/adminPromoDetailsCard"
import { CreatePromoModal } from "@/app/common/modals/adminCreatePromoModal"
import { EditPromoModal } from "@/app/common/modals/adminEditPromoModal"
import { DeletePromoModal } from "@/app/common/modals/adminDeletePromoModal"
import { Gift, TrendingUp } from "lucide-react"
import { useAppDispatch } from "@/lib/frontend/hooks/hook"
import { openCreateModal } from "@/lib/frontend/features/modals/promoModalSlice"
import { Pagination } from "swiper/modules"
import PaginationAdmin from "@/app/common/pagination/paginationAdmin"

const MOCK_PROMOS = [
  {
    id: "1",
    name: "Shirts - Promo",
    code: "cmmpo-00",
    type: "% off",
    discountAmount: "10%",
    usageLimit: 100,
    status: "active" as const,
    startDate: "11/12/24",
    endDate: "11/12/24",
  },
  {
    id: "2",
    name: "Shirts - Promo",
    code: "cmmpo-00",
    type: "% off",
    discountAmount: "10%",
    usageLimit: 100,
    status: "active" as const,
    startDate: "11/12/24",
    endDate: "11/12/24",
  },
  {
    id: "3",
    name: "Shirts - Promo",
    code: "cmmpo-00",
    type: "% off",
    discountAmount: "10%",
    usageLimit: 100,
    status: "active" as const,
    startDate: "11/12/24",
    endDate: "11/12/24",
  },
]

export default function PromosPage() {
  const dispatch = useAppDispatch()
  const [selectedPromos, setSelectedPromos] = useState<string[]>([])

  const handleSelectPromo = (id: string) => {
    setSelectedPromos((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <StatCard icon={Gift} title="Total Promos" subtitle="All promotions" value={2} />
          <StatCard icon={TrendingUp} title="Active promos" subtitle="All promotions" value={2} />
        </div>

        {/* Add Promo Button */}
        <Button
          onClick={() => dispatch(openCreateModal())}
          className="w-full mb-8 bg-primaryGreen hover:bg-primaryGreen/90 text-white py-6 text-base font-medium"
        >
          Add promo
        </Button>

        {/* Promos List */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">All promotions</h2>
          <div className="space-y-4">
            {MOCK_PROMOS.map((promo) => (
              <PromoCard
                key={promo.id}
                promo={promo}
                isSelected={selectedPromos.includes(promo.id)}
                onSelect={handleSelectPromo}
              />
            ))}
          </div>
        </div>

        {/* Pagination */}
        <PaginationAdmin/>
      </div>

      {/* Modals */}
      <CreatePromoModal />
      <EditPromoModal />
      <DeletePromoModal />
    </main>
  )
}
