import { FaLocationDot } from "react-icons/fa6";
import { parse, addBusinessDays, format } from "date-fns";

import GreenBtn from "@/app/components/buttons/greenBtn";
import GreenOutlineBtn from "@/app/components/buttons/greenOutlineBtn";
import OrangeBtn from "@/app/components/buttons/orangeBtn";

interface CartProps {
  arrival: string;
  soldBy: string;
  shipsFrom:string;
}

export default function Cart({ arrival, soldBy, shipsFrom }: CartProps) {

  // Parse the arrival date from the provided format
  const parsedDate = parse(arrival, "d'th' MMM yyyy", new Date());
  // Calculate the delivery date by adding 4 business days
  const deliveryDate = addBusinessDays(parsedDate, 4);
  // Format the delivery date
  const formattedDeliveryDate = format(deliveryDate, "do MMM yyyy");

  return (
    <section className="text-sm md:text-sm pb-6">
      <div className="flex gap-2 mt-4 justify-center text-sm md:text-md">
        <FaLocationDot color="#F58E47" size="40"/>
        <div className="md:mt-2">
          <span className="text-primaryOrange">Shipping Time:</span> Expect your order to arrive on <span className="font-semibold">{formattedDeliveryDate}</span>.
        </div>
      </div>
      <div className="my-2">
        <h4 className="text-lg text-[#056937]">In Stock</h4>
      </div>
      <div className="mt-4 flex flex-col items-center justify-center gap-6">
        <OrangeBtn btnText="Buy now"/>
        <GreenBtn btnText="Add to cart" />
        <GreenOutlineBtn btnText='Add to wishlist'/>
      </div>
      <div className="mt-4 lg:flex lg:justify-center lg:flex-col">
        <div>Sold by: <span className="font-semibold">{soldBy}</span></div>
        <div>Ships from: <span className="font-semibold">{shipsFrom}</span></div>
      </div>
      <hr className="lg:my-4 lg:hidden"/>
    </section>
  );
}

