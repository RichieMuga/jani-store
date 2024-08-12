import { IoMdArrowRoundForward } from "react-icons/io";
import Recommendations from "@/app/components/banners/recommendations";

import OrderTracking from "@/app/components/stepper/orderTrackingSteps";

export default function TrackOrder() {
  return (
    <section className="my-4">
      <div className="mx-2 flex flex-col items-center">
        <div className="w-full max-w-2xl">
          <div className="flex justify-between w-full mb-8">
            <div className="flex flex-col">
              <h4 className="font-medium text-xl">Your order</h4>
              <p className="text-xs">placed on 7/8/2024</p>
              <p className="text-xs">order ID: 123456789</p>
            </div>
            <div className="flex justify-between mt-auto">
              <p className="text-sm">
                Amt: <span className="font-medium">KES 29000</span>
              </p>
            </div>
          </div>
          {/*Steps vertical*/}
          <div className="flex justify-center w-full">
            <OrderTracking currentStep={1} />
          </div>
        </div>
      </div>
      <div className="mt-6 text-sm md:text-md">
        <h4 className="text-xl font-semibold mx-4 mb-2">Account settings</h4>
        <p className="text-linkBlue flex gap-1 mx-4">update personal information<IoMdArrowRoundForward size={22} /></p>
        <p className="mx-4">Edit address, payment method, and contact information</p>
      </div>
      <div className="mt-2 text-sm md:text-md">
        <p className="text-linkBlue flex gap-1 mx-4"> see past orders<IoMdArrowRoundForward size={22} /></p>
        <p className="mx-4">Edit address, payment method, and contact information</p>
      </div>
      <div className="my-6">
        <Recommendations title="Recommendations" />
      </div>
      <div className="flex flex-col mx-4 my-8 text-sm md:text-md">
        <h4 className="font-semibold">Need Help?</h4>
        <p>If you have any questions or concerns about your order, please don&apos;t hesitate to reach out to our <span className="text-linkBlue">customer support team.</span></p>
      </div>
    </section>
  );
}
