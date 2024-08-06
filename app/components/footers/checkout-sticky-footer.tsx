import Link from "next/link"

import OrangeBtn from "@/app/components/buttons/orangeBtn";

interface CheckoutSummaryCardProps {
  total: number;
  currency?: string;
}

const CheckoutSummaryCard: React.FC<CheckoutSummaryCardProps> = ({ 
  total, 
  currency = 'KES', 
}) => {
  return (
    <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-primaryGreen p-4 shadow-md">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-2">
          <span className="font-semibold">Total:</span>
          <span className="font-semibold">{currency} {total.toLocaleString()}</span>
        </div>
        <div className="text-xs text-gray-600 mb-4">
          By completing your purchase you agree to these <Link href="/termsAndConditions" className="text-linkBlue hover:underline"> Terms of Service </Link>
        </div>
        <div className="flex justify-center">
        <OrangeBtn btnText="Complete checkout"/>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSummaryCard;
