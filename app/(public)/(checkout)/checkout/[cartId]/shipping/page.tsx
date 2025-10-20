import StepsNavbar from "@/app/components/navbars/steps-navabar";
import ShippingForm from "@/app/components/forms/user-shipping-form";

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
