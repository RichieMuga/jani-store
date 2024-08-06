import PaymentInput from "@/app/components/input/form-payment-input"
import GreenBtn from "@/app/components/buttons/greenBtn"

export default function Mpesa() {
  return (
    <div className="border-r border-l border-b border-primaryGreen p-4 space-y-6 text-right">
      <PaymentInput label="Phone number" id="phone_number" placeholder="0712 345 720"/>
      
      <div className="flex justify-center">
        <GreenBtn btnText="Submit"/>
      </div>
      
      <p className="text-sm text-gray-600 text-left">
        You will receive a prompt on your mobile phone shortly. Please complete the payment process on your device.
      </p>
    </div>
  )
}
