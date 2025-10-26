import { Card } from "@/components/ui/card"
import type React from "react"

interface StatCardProps {
  title: string
  value: number
  description: string
  icon: React.ReactNode
}

export function StatCard({ title, value, description, icon }: StatCardProps) {
  return (
    <Card className="p-6 border border-gray-200 rounded-lg shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-primaryGreen mt-2">{value}</p>
          <p className="text-xs text-gray-500 mt-2">{description}</p>
        </div>
        <div className="text-primaryGreen text-2xl">{icon}</div>
      </div>
    </Card>
  )
}
