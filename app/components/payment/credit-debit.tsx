import PaymentInput from "@/app/components/input/form-payment-input"
import ExpiryDateInput from "@/app/components/input/form-payment-ExpiryDate"
import CVV from "@/app/components/input/form-payment-cvv"
import SaveCardCheckbox from "@/app/components/checkbox/form-payment-credit"

export default function CreditDebitPayment() {
  return (
    <div className="border-r border-l border-t border-primaryGreen p-4">
      <div className="space-y-4">
        <PaymentInput id="Card number" label="Card number" placeholder="1234 5678 9012 3456" />
        
        <div className="md:flex md:gap-4">
          <div className="md:w-1/2 mb-4 md:mb-0">
            <ExpiryDateInput />
          </div>
          <div className="md:w-1/2">
            <CVV />
          </div>
        </div>
        
        <PaymentInput id="Name on card" label="Name on card" placeholder="Name on card" />
        
        <SaveCardCheckbox
          id="saveCardForLater"
          name="saveCardForLater"
          onChange={(checked) => console.log('Save card checkbox:', checked)}
        />
      </div>
    </div>
  )
}
