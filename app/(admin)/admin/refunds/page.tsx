import { StatCard } from "@/app/common/cards/statsCard";
import { RefundCard } from "@/app/common/cards/adminRefundsDetailsCards";
import { EditRefundModal } from "@/app/common/modals/adminEditRefundModal";
import { DeleteRefundModal } from "@/app/common/modals/adminRefundDeleteModal";
import {
  mockRefunds,
  refundStats,
} from "@/lib/frontend/mockData/refund-dummy-data";
import { Package, Clock, CheckCircle } from "lucide-react";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin"

export default function RefundsPage() {
  return (
    <div className="space-y-8 p-6">
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title={
            refundStats.totalReturns > 0 ? "Total Returns" : "Total Returns"
          }
          value={refundStats.totalReturns}
          description={refundStats.totalReturnsDescription}
          icon={<Package className="w-6 h-6" />}
        />
        <StatCard
          title="Pending Returns"
          value={refundStats.pendingReturns}
          description={refundStats.pendingReturnsDescription}
          icon={<Clock className="w-6 h-6" />}
        />
        <StatCard
          title="Total Returns"
          value={refundStats.completedRefunds}
          description={refundStats.completedRefundsDescription}
          icon={<CheckCircle className="w-6 h-6" />}
        />
      </div>

      {/* All Returns Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">All returns</h2>
        <div className="space-y-4">
          {mockRefunds.map((refund) => (
            <RefundCard key={refund.id} refund={refund} />
          ))}
        </div>
      </div>

      {/* Pagination */}
      {/*<PaginationAdmin />*/}

      {/* Modals */}
      <EditRefundModal />
      <DeleteRefundModal />
    </div>
  );
}
