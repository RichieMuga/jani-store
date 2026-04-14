"use client";

import { useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import { openCreateModal } from "@/lib/frontend/features/modals/shipmentModalSlice";
import StatsCards from "@/app/common/cards/adminShipmentStatsCard";
import ShipmentList from "@/app/common/cards/AdminShipmentCardDetails";
import CreateShipmentModal from "@/app/common/modals/adminCreateShipmentsModal";
import EditShipmentModal from "@/app/common/modals/adminEditShipmentsModal";
import { dummyShipments } from "@/lib/frontend/mockData/shipment-dummy-data";
import { FiSearch } from "react-icons/fi";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin"

export default function Dashboard() {
  const dispatch = useDispatch();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filteredShipments = useMemo(() => {
    return dummyShipments.filter((shipment) => {
      const matchesSearch =
        shipment.trackingNumber
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        shipment.customerName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        filterStatus === "all" || shipment.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus]);

  const stats = {
    total: dummyShipments.length,
    inTransit: dummyShipments.filter((s) => s.status === "in-transit").length,
    deliveredToday: dummyShipments.filter((s) => s.status === "delivered")
      .length,
    totalValue: dummyShipments.reduce((sum, s) => sum + s.shippingCost, 0),
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        <StatsCards stats={stats} />

        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                placeholder="Search tracking number or customer..."
                value={searchTerm}
                className="flex-1 rounded-md border border-border bg-background px-4 py-2 text-foreground placeholder-muted-foreground"
              />
              <button
                onClick={() => {
                  // Search button - user will implement their own search logic
                }}
                className="rounded-md bg-primaryGreen px-4 py-2 text-white hover:bg-secondary/80 flex items-center gap-2"
              >
                <FiSearch size={18} />
                Search
              </button>
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-md border border-border bg-background px-4 py-2 text-foreground"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-transit">In Transit</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button
              onClick={() => dispatch(openCreateModal())}
              className="rounded-md bg-primaryGreen px-6 py-2 text-white hover:bg-opacity-90"
            >
              + Create Shipment
            </button>
          </div>
          <ShipmentList shipments={filteredShipments} />
        </div>
      </main>
      <div>{/*<PaginationAdmin/>*/}</div>
      <CreateShipmentModal />
      <EditShipmentModal />
    </div>
  );
}
