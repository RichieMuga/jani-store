"use client";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
} from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import { TrendingUp } from "lucide-react";

// Dummy sales data for the last 3 months
// Each entry represents daily sales over the past 90 days
const salesData = [
  // October 2024 - Starting lower, gradual increase
  { date: "2024-10-01", sales: 12500 },
  { date: "2024-10-05", sales: 13200 },
  { date: "2024-10-10", sales: 12800 },
  { date: "2024-10-15", sales: 14100 },
  { date: "2024-10-20", sales: 13900 },
  { date: "2024-10-25", sales: 15200 },
  { date: "2024-10-31", sales: 14800 },
  // November 2024 - Steady growth with some fluctuation
  { date: "2024-11-05", sales: 16100 },
  { date: "2024-11-10", sales: 15800 },
  { date: "2024-11-15", sales: 17200 },
  { date: "2024-11-20", sales: 16900 },
  { date: "2024-11-25", sales: 18500 },
  { date: "2024-11-30", sales: 17800 },
  // December 2024 - Strong upward trend
  { date: "2024-12-05", sales: 19200 },
  { date: "2024-12-10", sales: 18900 },
  { date: "2024-12-15", sales: 20500 },
  { date: "2024-12-20", sales: 21200 },
  { date: "2024-12-25", sales: 22800 },
  { date: "2024-12-31", sales: 23500 },
];

// Chart configuration for styling and labels
const chartConfig = {
  sales: {
    label: "Sales (KES)",
    color: "hsl(var(--chart-1))", // Uses the default chart color from shadcn theme
  },
};

// Custom tooltip component with proper typing
interface CustomTooltipProps extends TooltipProps<number, string> {
  active?: boolean;
  payload?: Array<{
    value: number;
    name: string;
    color: string;
    dataKey: string;
  }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="text-sm font-medium text-gray-900">
          {new Date(label as string).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
        <p className="text-sm text-gray-600">
          Sales: {Number(payload[0].value).toLocaleString()} KES
        </p>
      </div>
    );
  }
  return null;
};

export default function SalesChart() {
  // Calculate the percentage change from first to last data point
  const firstValue = salesData[0].sales;
  const lastValue = salesData[salesData.length - 1].sales;
  const percentageChange = (
    ((lastValue - firstValue) / firstValue) *
    100
  ).toFixed(1);

  return (
    <div className="w-full bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header section with title and metrics */}
      <div className="flex flex-col items-stretch space-y-0 border-b border-gray-200 p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <TrendingUp className="h-4 w-4" />
            Total Sales
          </h2>
          <p className="text-sm text-darkGray">
            Total sales for the last 3 months
          </p>
        </div>
        <div className="flex">
          {/* Display current total and growth percentage */}
          <div className="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t border-gray-200 px-6 py-4 text-left sm:border-l sm:border-t-0 sm:px-8 sm:py-6">
            <span className="text-xs text-darkGray">Current Total</span>
            <span className="text-lg font-bold leading-none text-gray-900 sm:text-3xl">
              {lastValue.toLocaleString()} KES
            </span>
            <span className="text-xs text-primaryGreen flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />+{percentageChange}% from 3
              months ago
            </span>
          </div>
        </div>
      </div>
      {/* Chart content area */}
      <div className="sm:p-2">
        {/* Chart container with responsive sizing */}
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[300px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={salesData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 20,
              }}
            >
              {/* Grid lines for better readability */}
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-gray-200"
                vertical={false}
              />
              {/* X-axis showing dates */}
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  // Format date to show month and day
                  const date = new Date(value);
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });
                }}
                className="text-xs fill-gray-500"
              />
              {/* Y-axis showing sales values */}
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                className="text-xs fill-gray-500"
              />
              {/* Custom tooltip that appears on hover */}
              <CustomTooltip />
              {/* The actual line chart */}
              <Line
                dataKey="sales"
                type="monotone" // Smooth curve
                stroke="#00575D"
                strokeWidth={2}
                dot={false} // Hide individual dots for cleaner look
                activeDot={{
                  r: 4,
                  className: "fill-white stroke-current",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
        {/* Additional trend information */}
        <div className="flex w-full items-start gap-2 text-sm mt-4">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 font-medium leading-none text-darkGray">
              Trending up by {percentageChange}% over the last 3 months
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex items-center gap-2 leading-none text-darkGray">
              Showing daily sales data from October to December 2024
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
