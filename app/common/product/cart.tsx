import { FaLocationDot } from "react-icons/fa6"
import { addBusinessDays, format, isValid, parseISO } from "date-fns"

import GreenBtn from "@/app/common/buttons/greenBtn"
import GreenOutlineBtn from "@/app/common/buttons/greenOutlineBtn"
import OrangeBtn from "@/app/common/buttons/orangeBtn"

interface CartProps {
  arrival?: string | Date // Can be ISO string, Date object, or undefined
  soldBy: string
  shipsFrom: string
  businessDaysToAdd?: number // Optional, defaults to 4
}

export default function Cart({ 
  arrival, 
  soldBy, 
  shipsFrom,
  businessDaysToAdd = 4 
}: CartProps) {
  
  // Parse and validate the arrival date
  const getDeliveryDate = (): string => {
    let baseDate: Date

    // If no arrival date provided, use today
    if (!arrival) {
      baseDate = new Date()
    } 
    // If arrival is already a Date object
    else if (arrival instanceof Date) {
      baseDate = arrival
    } 
    // If arrival is a string, try to parse it
    else {
      // Try ISO format first
      baseDate = parseISO(arrival)
      
      // If parsing failed, use today as fallback
      if (!isValid(baseDate)) {
        console.warn(`Invalid date format: ${arrival}. Using today's date.`)
        baseDate = new Date()
      }
    }

    // Calculate delivery date by adding business days
    const deliveryDate = addBusinessDays(baseDate, businessDaysToAdd)
    
    // Format and return
    return format(deliveryDate, "do MMM yyyy")
  }

  const formattedDeliveryDate = getDeliveryDate()

  return (
    <section className="text-sm md:text-sm pb-6">
      <div className="flex gap-2 mt-4 justify-center text-sm md:text-md">
        <FaLocationDot color="#F58E47" size={40}/>
        <div className="md:mt-2">
          <span className="text-primaryOrange">Shipping Time:</span> Expect your order to arrive on{" "}
          <span className="font-semibold">{formattedDeliveryDate}</span>.
        </div>
      </div>
      <div className="my-2">
        <h4 className="text-lg text-[#056937]">In Stock</h4>
      </div>
      <div className="mt-4 flex flex-col items-center justify-center gap-6">
        <OrangeBtn btnText="Buy now"/>
        <GreenBtn btnText="Add to cart" />
        <GreenOutlineBtn btnText="Add to wishlist"/>
      </div>
      <div className="mt-4 lg:flex lg:justify-center lg:flex-col">
        <div>Sold by: <span className="font-semibold">{soldBy}</span></div>
        <div>Ships from: <span className="font-semibold">{shipsFrom}</span></div>
      </div>
      <hr className="lg:my-4 lg:hidden"/>
    </section>
  )
}
