"use client"

import { useEffect, useState } from "react"
import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

type ChartEntry = {
  date: string
  sales: number
}

type SalesSummary = {
  totalSales: number
  currency: string
  trendPercentage: number
  dataPoints: number
  startDate: string
  endDate: string
}

const chartConfig = {
  sales: {
    label: "Sales (KES)",
    color: "hsl(var(--chart-1))",
  },
}

export default function AdminSalesGraph() {
  const [chartData, setChartData] = useState<ChartEntry[]>([])
  const [summary, setSummary] = useState<SalesSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchSales() {
      try {
        const res = await fetch("/api/dashboard/sales")
        const json = await res.json()
        if (json.success) {
          setChartData(json.data.chartData)
          setSummary(json.data.summary)
        } else {
          setError("Failed to load sales data.")
        }
      } catch (err) {
        console.error("Error fetching sales data:", err)
        setError("An error occurred while fetching sales data.")
      } finally {
        setLoading(false)
      }
    }

    fetchSales()
  }, [])

  const trend = summary?.trendPercentage ?? 0
  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus
  const trendColor = trend > 0 ? "text-green-600" : trend < 0 ? "text-red-500" : "text-gray-400"

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" })

  const formatDateLong = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })

  return (
    <div className="w-full bg-white rounded-lg border border-gray-200 shadow-sm mt-6">
      {/* Header */}
      <div className="flex flex-col items-stretch space-y-0 border-b border-gray-200 p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <TrendingUp className="h-4 w-4" />
            Total Sales
          </h2>
          <p className="text-sm text-gray-600">
            {summary
              ? `${formatDateLong(summary.startDate)} – ${formatDateLong(summary.endDate)}`
              : "Last 90 days"}
          </p>
        </div>

        <div className="flex">
          <div className="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t border-gray-200 px-6 py-4 text-left sm:border-l sm:border-t-0 sm:px-8 sm:py-6">
            <span className="text-xs text-gray-500">Total Sales</span>
            <span className="text-lg font-bold leading-none text-gray-900 sm:text-3xl">
              {loading ? "—" : `${(summary?.totalSales ?? 0).toLocaleString()} ${summary?.currency ?? "KES"}`}
            </span>
            <span className={`text-xs flex items-center gap-1 ${trendColor}`}>
              <TrendIcon className="h-3 w-3" />
              {trend === 0
                ? "No change from last period"
                : `${trend > 0 ? "+" : ""}${trend}% from last period`}
            </span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="px-2 sm:p-6">
        {loading ? (
          <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">
            Loading chart data...
          </div>
        ) : error ? (
          <div className="h-[300px] flex items-center justify-center text-red-500 text-sm">
            {error}
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                  tickFormatter={formatDate}
                  className="text-xs fill-gray-500"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                  className="text-xs fill-gray-500"
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => formatDateLong(value)}
                      formatter={(value) => [
                        `${Number(value).toLocaleString()} KES`,
                        "Sales",
                      ]}
                    />
                  }
                />
                <Line
                  dataKey="sales"
                  type="monotone"
                  stroke="var(--color-sales)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, className: "fill-white stroke-current" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}

        {/* Footer */}
        {!loading && !error && (
          <div className="flex w-full items-start gap-2 text-sm mt-4">
            <div className="grid gap-2">
              <div className={`flex items-center gap-2 font-medium leading-none ${trendColor}`}>
                {trend === 0
                  ? "No sales recorded in this period"
                  : `Trending ${trend > 0 ? "up" : "down"} by ${Math.abs(trend)}% over the last 90 days`}
                <TrendIcon className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 leading-none text-gray-500">
                Showing daily sales data · {summary?.dataPoints ?? 0} data points
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
