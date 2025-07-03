"use client";
import { useState } from "react";
import { IoMdLock } from "react-icons/io";
import { IoCardOutline } from "react-icons/io5";
import { LuSmartphone } from "react-icons/lu";
import Image from "next/image"

import NavbarSteps from "@/app/components/navbars/steps-navabar";
import CreditDebitPayment from "@/app/components/payment/credit-debit";
import Mpesa from "@/app/components/payment/mpesa";
import CheckoutSummaryCard from "@/app/components/footers/checkout-sticky-footer";

export default function PaymentPage() {
  const [paymentMethod, setPaymentMethod] = useState<"credit" | "mpesa">(
    "credit",
  );
  return (
    <section>
      <NavbarSteps
        activeClipboardList={1}
        activePackageStrokeFill={2}
        activeCreditCardStrokeFill={1}
        activeHeightPaymentToReview={"2px"}
        activeHeightPackageToPayment={"4px"}
        logo_image={true}
      />
      <div className="max-w-xl mx-auto p-4 bg-white rounded-sm shadow-md border-1 border-gray">
        <h3 className="text-2xl font-semibold mb-4">Payment</h3>
        <div className="flex justify-between text-sm mb-4">
          <h4 className="font-semibold text-lg">Payment method</h4>
          <div className="flex mt-1">
            <p className="text-darkGray ">Secured connection</p>
            <IoMdLock size={20} color="#5B5B5B" />
          </div>
        </div>
        <div className="mb-4 flex flex-col items-start w-full">
          <div className="w-full">
            <label className="flex items-center border-t border-r border-l border-primayGreen py-2 px-4 w-full">
              <div className="flex items-center flex-grow">
                <input
                  type="radio"
                  className="form-radio"
                  name="paymentMethod"
                  value="credit"
                  checked={paymentMethod === "credit"}
                  onChange={() => setPaymentMethod("credit")}
                />
                <div className="flex ml-3">
                  <span className="border-gray"><IoCardOutline className="mt-1" /></span>
                  <span className="ml-2 font-semibold">Credit/Debit Card</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Image src="/payment-logo/logos_mastercard.svg" height={20} width={25} alt="mastercard" />
                <Image src="payment-logo/logos_visa.svg" height={10} width={30} alt="visa" />
              </div>
            </label>
            {paymentMethod === 'credit' && <CreditDebitPayment />}
          </div>
          <div className="w-full">
            <label className="flex items-center border border-primayGreen py-2 px-4 w-full">
              <div className="flex items-center flex-grow">
                <input
                  type="radio"
                  className="form-radio"
                  name="paymentMethod"
                  value="mpesa"
                  checked={paymentMethod === "mpesa"}
                  onChange={() => setPaymentMethod("mpesa")}
                />
                <div className="flex ml-3">
                  <span className="border-gray"><LuSmartphone className="mt-1" /></span>
                  <span className="ml-2 font-semibold">Mpesa</span>
                </div>
              </div>
              <div>
                <Image src="/payment-logo/logos_mpesa.svg" height={22} width={44} alt="mpesa" />
              </div>
            </label>
            {paymentMethod === 'mpesa' && <Mpesa />}
          </div>
        </div>
      </div>
      <CheckoutSummaryCard currency="KES" total={2468} />
    </section>
  );
}
