import { Card } from "@/components/ui/card"
import type React from "react"

interface StatCardProps {
  icon: React.ReactNode
  title: string
  value: string | number
  description: string
  percentage?: number | string
}

export function AdminCustomerStatCard({ icon, title, value, description }: StatCardProps) {
  return (
    <Card className="p-6 border border-border">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-active rounded-lg text-primaryGreen">{icon}</div>
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
    </Card>
  )
}
