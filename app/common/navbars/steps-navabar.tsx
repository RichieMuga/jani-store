import Image from "next/image";

import { LuPackage, LuClipboardList } from "react-icons/lu";
import { GoCreditCard } from "react-icons/go";
import Logo from "@/public/jani_logo.svg";

interface NavbarStepsProps {
  activePackageStrokeFill: number;
  activeHeightPackageToPayment: string;
  activeCreditCardStrokeFill: number;
  activeHeightPaymentToReview: string;
  activeClipboardList: number;
  logo_image: boolean;
}

export default function NavbarSteps({
  logo_image,
  activePackageStrokeFill,
  activeHeightPackageToPayment,
  activeCreditCardStrokeFill,
  activeHeightPaymentToReview,
  activeClipboardList,
}: NavbarStepsProps) {
  return (
    <nav>
      {logo_image && (
        <div className="flex justify-center mt-6">
          <Image src={Logo} alt="Jani Store" />
        </div>
      )}
      <div className="p-6 flex w-full items-center justify-between">
        <div className="flex items-center flex-1">
          <div className="flex flex-col items-center">
            <LuPackage
              size={30}
              color="#00575D"
              strokeWidth={activePackageStrokeFill}
            />
            <p className="text-xs text-primaryGreen">Shipping</p>
          </div>
          <div
            style={{ height: activeHeightPackageToPayment }}
            className="bg-primaryGreen flex-grow rounded-sm"
          ></div>
        </div>
        <div className="flex items-center flex-1">
          <div className="flex flex-col items-center">
            <GoCreditCard
              size={30}
              color="#00575D"
              strokeWidth={activeCreditCardStrokeFill}
            />
            <p className="text-xs text-primaryGreen">Payment</p>
          </div>
          <div
            style={{ height: activeHeightPaymentToReview }}
            className="bg-primaryGreen flex-grow rounded-sm"
          ></div>
        </div>
        <div className="flex flex-col items-center">
          <LuClipboardList
            size={30}
            color="#00575D"
            strokeWidth={activeClipboardList}
          />
          <p className="text-xs text-primaryGreen">Review</p>
        </div>
      </div>
    </nav>
  );
}
