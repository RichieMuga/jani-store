import { FiTrendingUp } from "react-icons/fi"
import { Card } from "@/components/ui/card"

interface StatsCardsProps {
  stats: {
    total: number
    inTransit: number
    deliveredToday: number
    totalValue: number
  }
}

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total Shipments</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{stats.total}</p>
            <p className="mt-1 text-xs text-muted-foreground">All time shipments</p>
          </div>
          <FiTrendingUp className="text-primaryGreen" size={24} />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">In Transit</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{stats.inTransit}</p>
            <p className="mt-1 text-xs text-muted-foreground">Active shipments</p>
          </div>
          <div className="rounded-full bg-processing/20 p-2">
            <div className="h-4 w-4 rounded-full bg-processing" />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Delivered today</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{stats.deliveredToday}</p>
            <p className="mt-1 text-xs text-muted-foreground">All time shipments</p>
          </div>
          <div className="rounded-full bg-delivered/20 p-2">
            <div className="h-4 w-4 rounded-full bg-delivered" />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total Shipments</p>
            <p className="mt-2 text-3xl font-bold text-foreground">KES {stats.totalValue.toLocaleString()}</p>
            <p className="mt-1 text-xs text-muted-foreground">Total value</p>
          </div>
          <FiTrendingUp className="text-primaryGreen" size={24} />
        </div>
      </Card>
    </div>
  )
}
