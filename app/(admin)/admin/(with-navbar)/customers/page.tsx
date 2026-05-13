"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { openAddCustomerModal } from "@/lib/frontend/features/modals/customerModalSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminCustomerStatCard } from "@/app/common/cards/adminCustomerStatsCard";
import { CustomerCard } from "@/app/common/cards/adminCustomerDetailsCard";
import { AddCustomerModal } from "@/app/common/modals/adminCreateCustomerModal";
import { EditCustomerModal } from "@/app/common/modals/adminEditCustomerModal";
import { mockCustomers } from "@/lib/frontend/mockData/customer-dummy-data";
import { Users, UserPlus, ShoppingCart, TrendingUp } from "lucide-react";
// import AdminStatsCard from "@/app/common/cards/adminStatisticsCard";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin";

export default function CustomersPage() {
  const dispatch = useDispatch();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All customers");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredCustomers = mockCustomers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "All customers" || customer.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const totalCustomers = mockCustomers.length;
  const newThisMonth = 0;
  const averageOrderValue = 123.8;
  const activeShoppers = 1;

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Customers</h1>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <AdminCustomerStatCard
            icon={<Users className="h-6 w-6" />}
            title="Total Customers"
            value={totalCustomers}
            description="registered users"
          />
          <AdminCustomerStatCard
            icon={<UserPlus className="h-6 w-6" />}
            title="New this month"
            value={newThisMonth}
            description="New Registered users"
          />
          <AdminCustomerStatCard
            icon={<ShoppingCart className="h-6 w-6" />}
            title="Average order value"
            value={`KES ${averageOrderValue}`}
            description="Per customer order"
          />
          <AdminCustomerStatCard
            icon={<TrendingUp className="h-6 w-6" />}
            title="Active Shoppers"
            value={activeShoppers}
            description="Recurring in the last 30 days"
          />
        </div>

        {/* Add Customer Button */}
        <div className="mb-6">
          <Button
            onClick={() => dispatch(openAddCustomerModal())}
            className="w-full bg-primaryGreen hover:bg-secondaryDarkGreen text-white py-6 text-base"
          >
            <UserPlus className="h-5 w-5 mr-2" />
            Add new customer
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-3 mb-6">
          <Input
            placeholder="Search customers ..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="flex-1"
          />
          <Button className="bg-primaryGreen hover:bg-secondaryDarkGreen text-white px-6">
            Search
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-3 mb-6">
          {["All customers", "Active", "Inactive"].map((status) => (
            <Button
              key={status}
              variant={filterStatus === status ? "default" : "outline"}
              onClick={() => {
                setFilterStatus(status);
                setCurrentPage(1);
              }}
              className={
                filterStatus === status
                  ? "bg-primaryGreen hover:bg-secondaryDarkGreen text-white"
                  : ""
              }
            >
              {status}
            </Button>
          ))}
        </div>

        {/* Customer List */}
        <div className="space-y-3 mb-8">
          {paginatedCustomers.map((customer) => (
            <CustomerCard key={customer.id} customer={customer} />
          ))}
        </div>
        {/* <PaginationAdmin /> */}
      </div>

      <AddCustomerModal />
      <EditCustomerModal />
    </main>
  );
}
