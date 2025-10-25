import StepsNavbar from "@/app/common/navbars/steps-navabar";
import ShippingForm from "@/app/common/forms/user-shipping-form";

export default function CheckoutCart() {
  return (
    <div className="shadow-md">
      <StepsNavbar
        activeClipboardList={1}
        activePackageStrokeFill={2}
        activeCreditCardStrokeFill={0}
        activeHeightPaymentToReview="2px"
        activeHeightPackageToPayment="2px"
        logo_image={true}
      />
      <ShippingForm />
    </div>
  );
}
