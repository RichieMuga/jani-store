import { FaChartLine } from "react-icons/fa6";
import { FaUsers } from "react-icons/fa";
import { FaRegMoneyBillAlt } from "react-icons/fa";
import { GoPackage } from "react-icons/go";

import AdminStatsCard from "@/app/components/cards/adminStatisticsCard";
import AdminSalesGraph from "@/app/components/graphs/adminSalesGraph";

export default function DashboardPage() {
  return (
    <section>
      {/*Sales cards displaying figures of the store*/}
      <div className="gap-4 md:grid md:grid-cols-2 lg:grid-cols-4">
        <AdminStatsCard
          icon={<FaChartLine />}
          title="Total Sales"
          figure={18000}
          figureName="KES"
          percentage={20}
        />
        <AdminStatsCard
          icon={<FaUsers />}
          title="Total Customers"
          figure={20}
          figureName="People"
          percentage={10}
        />
        <AdminStatsCard
          icon={<FaRegMoneyBillAlt />}
          title="Total Revenue"
          figure={20}
          figureName="People"
          percentage={10}
        />
        <AdminStatsCard
          icon={<GoPackage />}
          title="Total Orders"
          figure={20}
          figureName="People"
          percentage={10}
        />
      </div>
      {/*Sales cards displaying figures of the store*/}
      <div>
        <AdminSalesGraph/>
      </div>
    </section>
  );
}
