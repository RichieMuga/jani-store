"use client";

import { useState } from "react";
import { MdExpandLess, MdExpandMore, MdCalendarToday } from "react-icons/md";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";

interface OrderFilterOptionsAdminProps {
  onClose?: () => void;
}

interface OrderStatus {
  pending: boolean;
  processing: boolean;
  shipped: boolean;
  delivered: boolean;
  cancelled: boolean;
  refunded: boolean;
}

interface OrderFilterData {
  orderStatus: OrderStatus;
  dateRange: {
    from: string;
    to: string;
  };
  priceRange: number;
  customer: string;
}

export default function OrderFilterOptionsAdmin({
  onClose = () => {},
}: OrderFilterOptionsAdminProps) {
  const [orderStatus, setOrderStatus] = useState<OrderStatus>({
    pending: true,
    processing: false,
    shipped: false,
    delivered: false,
    cancelled: false,
    refunded: false,
  });

  const [dateRangeExpanded, setDateRangeExpanded] = useState<boolean>(true);
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
  const [toDate, setToDate] = useState<Date | undefined>(undefined);
  const [priceRange, setPriceRange] = useState<number>(0);
  const [customer, setCustomer] = useState<string>("");

  const handleStatusChange = (status: keyof OrderStatus): void => {
    setOrderStatus((prev) => ({
      ...prev,
      [status]: !prev[status],
    }));
  };

  const handleClearAll = (): void => {
    setOrderStatus({
      pending: false,
      processing: false,
      shipped: false,
      delivered: false,
      cancelled: false,
      refunded: false,
    });
    setFromDate(undefined);
    setToDate(undefined);
    setPriceRange(0);
    setCustomer("");
  };

  const handleCancel = (): void => {
    onClose();
  };

  const handleApplyFilter = (): void => {
    const filterData: OrderFilterData = {
      orderStatus,
      dateRange: {
        from: fromDate ? format(fromDate, "dd/MM/yyyy") : "",
        to: toDate ? format(toDate, "dd/MM/yyyy") : "",
      },
      priceRange,
      customer,
    };
    console.log("Applying filters:", filterData);
    onClose();
  };

  // Count active filters
  const activeStatusCount = Object.values(orderStatus).filter(Boolean).length;

  return (
    <div className="flex flex-col h-full">
      {/* Clear All Button */}
      <div className="flex justify-end p-4 pb-0">
        <button
          onClick={handleClearAll}
          className="text-teal-600 text-sm font-medium hover:text-teal-700 transition-colors"
        >
          Clear all
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 space-y-6">
        {/* Order Status */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-900">Order status</h3>
            {activeStatusCount > 0 && (
              <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-medium">
                {activeStatusCount}
              </span>
            )}
          </div>
          <div className="space-y-3">
            {(
              Object.entries(orderStatus) as [keyof OrderStatus, boolean][]
            ).map(([key, checked]) => (
              <label
                key={key}
                className="flex items-center space-x-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleStatusChange(key)}
                  className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500 focus:ring-2"
                />
                <span className="text-gray-700 capitalize group-hover:text-gray-900 transition-colors">
                  {key}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div>
          <button
            onClick={() => setDateRangeExpanded(!dateRangeExpanded)}
            className="flex items-center justify-between w-full mb-4 group"
          >
            <h3 className="font-medium text-gray-900 group-hover:text-gray-700 transition-colors">
              Date Range
            </h3>
            {dateRangeExpanded ? (
              <MdExpandLess
                size={20}
                className="text-gray-400 group-hover:text-gray-600 transition-colors"
              />
            ) : (
              <MdExpandMore
                size={20}
                className="text-gray-400 group-hover:text-gray-600 transition-colors"
              />
            )}
          </button>
          {dateRangeExpanded && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  From Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full flex items-center justify-start px-3 py-2 text-left font-normal h-10 bg-transparent border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    >
                      <MdCalendarToday className="mr-2 h-4 w-4 text-gray-400" />
                      <span
                        className={fromDate ? "text-gray-900" : "text-gray-500"}
                      >
                        {fromDate
                          ? format(fromDate, "dd/MM/yyyy")
                          : "Pick a date"}
                      </span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={fromDate}
                      onSelect={setFromDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  To Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full flex items-center justify-start px-3 py-2 text-left font-normal h-10 bg-transparent border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    >
                      <MdCalendarToday className="mr-2 h-4 w-4 text-gray-400" />
                      <span
                        className={toDate ? "text-gray-900" : "text-gray-500"}
                      >
                        {toDate ? format(toDate, "dd/MM/yyyy") : "Pick a date"}
                      </span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={toDate}
                      onSelect={setToDate}
                      initialFocus
                      disabled={(date: Date) => (fromDate ? date < fromDate : false)}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}
        </div>

        {/* Price Range */}
        <div>
          <h3 className="font-medium text-gray-900 mb-4">Price Range</h3>
          <div className="space-y-4">
            <div className="relative">
              <input
                type="range"
                min="0"
                max="100000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #14b8a6 0%, #14b8a6 ${
                    (priceRange / 100000) * 100
                  }%, #e5e7eb ${(priceRange / 100000) * 100}%, #e5e7eb 100%)`,
                }}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>0 Kes</span>
                <span>100,000 Kes</span>
              </div>
            </div>
            <div className="text-center">
              <span className="inline-block bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                {priceRange.toLocaleString()} Kes
              </span>
            </div>
          </div>
        </div>

        {/* Customer */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Customer
          </label>
          <input
            type="text"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="Search customer name..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
          />
        </div>

        {/* Add some bottom padding for the last item */}
        <div className="h-4"></div>
      </div>

      {/* Footer - Fixed at bottom */}
      <div className="flex gap-3 p-4 border-t bg-white">
        <button
          onClick={handleCancel}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleApplyFilter}
          className="flex-1 px-4 py-3 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors"
        >
          Apply filter
        </button>
      </div>
    </div>
  );
}
