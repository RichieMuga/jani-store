import Image from "next/image";

import NavbarSteps from "@/app/components/navbars/steps-navabar";
import GreenBtn from "@/app/components/buttons/greenBtn";

export default function OrderDetails() {
  return (
    <>
      <NavbarSteps
        activeClipboardList={2}
        activePackageStrokeFill={2}
        activeCreditCardStrokeFill={1}
        activeHeightPaymentToReview={"4px"}
        activeHeightPackageToPayment={"4px"}
        logo_image={false}
      />
      <div className="flex justify-center">
        <div className="border border-primaryGreen px-4 py-4 mx-2 my-6 max-w-5xl mx-auto">
          <div className="flex flex-col gap-4">
            <Image
              src="/jani_logo_no_name.svg"
              alt="Jani Logo"
              height={36}
              width={29}
            />
            <h4 className="font-semibold text-2xl">Your order is confirmed!</h4>
            <div className="flex flex gap-2 flex-col">
              <h5 className="font-semibold text-lg">Thank you Richie.</h5>
              <p>
                For shopping with jani store. Your order has been confirmed and
                will be shipped in the next{" "}
                <span className="font-semibold"> 4 days</span>.
              </p>
            </div>
          </div>
          <div className="my-2">
            <table className="w-full table-auto border-collapse">
              <tbody className="text-gray-800 text-sm">
                <tr className="border-b-0">
                  <td className="px-4 py-2 font-semibold text-darkGray">
                    Order Date:
                  </td>
                  <td className="px-4 py-2">07/08/2024</td>
                </tr>
                <tr className="border-b-0">
                  <td className="px-4 py-2 font-medium font-semibold text-darkGray">
                    Order Number:
                  </td>
                  <td className="px-4 py-2">124567890</td>
                </tr>
                <tr className="border-b-0">
                  <td className="px-4 py-2 font-medium font-semibold text-darkGray">
                    Payment:
                  </td>
                  <td className="px-4 py-2">
                    <Image
                      src="/payment-logo/logos_mpesa.svg"
                      alt="Payment"
                      width={40}
                      height={40}
                    />
                  </td>
                </tr>
                <tr className="border-b-0">
                  <td className="px-4 py-2 font-medium font-semibold text-darkGray">
                    Shipping Address:
                  </td>
                  <td className="px-4 py-2">Nairobi, Kenya</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="border-b">
                  <td className="px-4 py-2">
                    <Image
                      src="/hp2.jpg"
                      alt="HP EliteBook 840 G5"
                      width={100}
                      height={100}
                    />
                  </td>
                  <td className="px-4 py-2">
                    <h3 className="font-medium text-lg">
                      HP ELITEBOOK 840 G5 INTEL CORE i7|8TH GEN|16GB RAM|256GB
                      SSD|14&quot;|DOS|TOUCH
                    </h3>
                    <div className="flex items-center text-sm">
                      <p className="text-darkGray mr-2">Quantity:</p>
                      <p className="text-darkGray">1</p>
                    </div>
                    <div className="flex items-center text-sm">
                      <p className="text-darkGray">Color:</p>
                      <p className="text-darkGray">silver</p>
                    </div>
                  </td>
                  <td className="px-4 py-2 font-medium text-lg">KES 29,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <table className="w-full border-collapse">
              <tbody>
                <tr>
                  <td className="px-4 py-2 font-medium text-darkGray">
                    Subtotal:
                  </td>
                  <td className="px-4 py-2 font-medium text-right">
                    KES 25,000
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium text-darkGray">
                    Shipping fee:
                  </td>
                  <td className="px-4 py-2 font-medium text-right">
                    KES 5,000
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium text-darkGray">
                    Tax fee:
                  </td>
                  <td className="px-4 py-2 font-medium text-right">KES 500</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium text-darkGray">
                    Discount:
                  </td>
                  <td className="px-4 py-2 font-medium text-primaryGreen text-right">
                    KES 500
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Total:</td>
                  <td className="px-4 py-2 font-medium text-right">
                    KES 29,000
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-4 items-center">
            <p className="font-medium p-4 text-left">
              We&apos;ll be sending a shipping confirmation email when the item
              is shipped successfully. Meanwhile feel free to track your order
              with the button below.
            </p>
            <GreenBtn btnText="Track your order" />
          </div>
          <div className="flex flex-col gap-2 my-4 px-4">
            <p className="font-bold">Thank you for shopping with us,</p>
            <p>Jani Team.</p>
          </div>
        </div>
      </div>
    </>
  );
}
