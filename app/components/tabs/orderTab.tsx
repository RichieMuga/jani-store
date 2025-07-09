"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import AdminOrderDetailsCard from "@/app/components/cards/adminOrderDetailsCard";

export default function Component() {
  const tabs = [
    { id: "all", label: "All orders", count: 20 },
    { id: "active", label: "Active", count: 1 },
    { id: "completed", label: "Completed", count: 19 },
    { id: "cancelled", label: "Cancelled", count: 0 },
  ];

  const handleTabClick = (tabId: string) => {
    const tab = tabs.find((t) => t.id === tabId);
    console.log(`Clicked on ${tab?.label} tab`);
  };

  return (
    <div className="w-full">
      <Tabs defaultValue="all" className="w-full">
        <div className="w-full">
          <div className="px-4 overflow-x-auto scrollbar-hide">
            <TabsList className="flex bg-transparent rounded-none h-auto p-0 w-max min-w-full">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className="relative px-4 py-3 text-sm font-medium bg-transparent border-b-2 border-transparent rounded-none text-gray-600 hover:text-green-700 hover:border-green-300 transition-colors data-[state=active]:bg-transparent data-[state=active]:border-primaryGreen data-[state=active]:text-primaryGreen data-[state=active]:shadow-none flex-shrink-0"
                >
                  <span className="whitespace-nowrap">
                    {tab.label}
                    {tab.count > 0 && (
                      <span className="ml-1 text-gray-500 data-[state=active]:text-green-500">
                        ({tab.count})
                      </span>
                    )}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>

        <div>
          <TabsContent value="all" className="mt-6">
          </TabsContent>

          <TabsContent value="active" className="mt-6">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-900">
                Currently viewing:{" "}
                <span className="font-semibold">Active orders</span>
              </p>
              <p className="text-sm text-green-700 mt-1">
                Showing 1 active order. Check the console to see the click
                events!
              </p>
            </div>
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-900">
                Currently viewing:{" "}
                <span className="font-semibold">Completed orders</span>
              </p>
              <p className="text-sm text-green-700 mt-1">
                Showing 19 completed orders. Check the console to see the click
                events!
              </p>
            </div>
          </TabsContent>

          <TabsContent value="cancelled" className="mt-6">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-900">
                Currently viewing:{" "}
                <span className="font-semibold">Cancelled orders</span>
              </p>
              <p className="text-sm text-green-700 mt-1">
                No cancelled orders. Check the console to see the click events!
              </p>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
