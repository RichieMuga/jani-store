"use client"

import { useEffect, useState } from "react";
import { FaChartLine } from "react-icons/fa6";
import { FaUsers } from "react-icons/fa";
import { FaRegMoneyBillAlt } from "react-icons/fa";
import { GoPackage } from "react-icons/go";
import AdminStatsCard from "@/app/common/cards/adminStatisticsCard";
import AdminSalesGraph from "@/app/common/graphs/adminSalesGraph";

type StatsData = {
  totalSales: { figure: number; figureName: string; percentage: number };
  totalRevenue: { figure: number; figureName: string; percentage: number };
  totalCustomers: { figure: number; figureName: string; percentage: number };
  totalOrders: { figure: number; figureName: string; percentage: number };
};

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/dashboard/stats");
        const json = await res.json();
        if (json.success) {
          setStats(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return (
    <section>
      {/* Sales cards displaying figures of the store */}
      <div className="gap-4 md:grid md:grid-cols-2 lg:grid-cols-4">
        <AdminStatsCard
          icon={<FaChartLine />}
          title="Total Sales"
          figure={loading ? "—" : stats?.totalSales.figure ?? 0}
          figureName={stats?.totalSales.figureName ?? "KES"}
          percentage={loading ? "No comment" : stats?.totalSales.percentage ?? 0}
          loading={loading}
        />
        <AdminStatsCard
          icon={<FaUsers />}
          title="Total Customers"
          figure={loading ? "—" : stats?.totalCustomers.figure ?? 0}
          figureName={stats?.totalCustomers.figureName ?? "People"}
          percentage={loading ? "No comment" : stats?.totalCustomers.percentage ?? 0}
          loading={loading}
        />
        <AdminStatsCard
          icon={<FaRegMoneyBillAlt />}
          title="Total Revenue"
          figure={loading ? "—" : stats?.totalRevenue.figure ?? 0}
          figureName={stats?.totalRevenue.figureName ?? "KES"}
          percentage={loading ? "No comment" : stats?.totalRevenue.percentage ?? 0}
          loading={loading}
        />
        <AdminStatsCard
          icon={<GoPackage />}
          title="Total Orders"
          figure={loading ? "—" : stats?.totalOrders.figure ?? 0}
          figureName={stats?.totalOrders.figureName ?? "Orders"}
          percentage={loading ? "No comment" : stats?.totalOrders.percentage ?? 0}
          loading={loading}
        />
      </div>

      {/* Sales graph */}
      <div>
        <AdminSalesGraph />
      </div>
    </section>
  );
}
