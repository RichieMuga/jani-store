import { Card, CardContent } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  icon: LucideIcon
  title: string
  subtitle: string
  value: number
}

export function StatCard({ icon: Icon, title, subtitle, value }: StatCardProps) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-[#C6F6D5] p-3">
            <Icon className="h-6 w-6 text-primaryGreen" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-darkGray">{title}</p>
            <p className="text-xs text-gray-500 mb-2">{subtitle}</p>
            <p className="text-2xl font-bold text-primaryGreen">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
