"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const STATUS_MAP: Record<string, string | undefined> = {
  all: undefined,
  active: "PROCESSING",
  completed: "DELIVERED",
  cancelled: "CANCELLED",
};

const tabs = [
  { id: "all", label: "All orders" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

interface OrderTabProps {
  onStatusChange?: (status?: string) => void;
}

export default function OrderTab({ onStatusChange }: OrderTabProps) {
  const handleTabClick = (tabId: string) => {
    onStatusChange?.(STATUS_MAP[tabId]);
  };

  return (
    <div className="w-full">
      <Tabs defaultValue="all" className="w-full">
        <div className="px-4 overflow-x-auto scrollbar-hide">
          <TabsList className="flex bg-transparent rounded-none h-auto p-0 w-max min-w-full">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className="relative px-4 py-3 text-sm font-medium bg-transparent border-b-2 border-transparent rounded-none text-gray-600 hover:text-green-700 hover:border-green-300 transition-colors data-[state=active]:bg-transparent data-[state=active]:border-primaryGreen data-[state=active]:text-primaryGreen data-[state=active]:shadow-none flex-shrink-0"
              >
                <span className="whitespace-nowrap">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>
    </div>
  );
}
