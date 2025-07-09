import { FaTruck } from "react-icons/fa6";
import { FaMoneyBill } from "react-icons/fa";
import { FaRegUser } from "react-icons/fa";
import { GoPackage } from "react-icons/go";
import { MdDiscount } from "react-icons/md";

import SmallTag from "@/app/components/tags/smallTags";

type AdminOrderDetailsCardProps = {
  orderId: number;
  tag: string;
  delivery_mode: string;
  ETA: string;
  price: string;
  accountName: string;
  accountEmail: string;
  noOfItems: number;
  discount: boolean;
  note: string | null;
};

export default function AdminOrderDetailsCard({
  orderId,
  tag,
  delivery_mode,
  ETA,
  price,
  accountName,
  accountEmail,
  discount,
  noOfItems,
  note,
}: AdminOrderDetailsCardProps) {
  return (
    <div className="shadow-md bg-lightGray">
      <div className="border px-2 py-4 border-primaryGreen flex flex-col gap-6">
        <div className="flex justify-between">
          <div className="flex gap-1">
            <p>Order no: # </p>
            <p>{orderId}</p>
          </div>
          <SmallTag status={tag} />
        </div>
        <div className="flex justify-between">
          <p>Delivery mode: </p>
          <p>{delivery_mode}</p>
        </div>
        <div className="flex justify-between">
          <div className="flex justify-between gap-2">
            <FaTruck size={24} />
            <p>ETA:</p>
          </div>
          <p>{ETA}</p>
        </div>
        <div className="flex justify-between">
          <div className="flex gap-2">
            <FaMoneyBill size={24} />
            <p>Price</p>
          </div>
          <p>KES {price}</p>
        </div>
      </div>
      <div className="border border-primaryGreen py-2 px-2 flex flex-col gap-6 bg-white">
        <div className="flex gap-1">
          <FaRegUser size={24} className="mt-2" />
          <div>
            <p className="text-primaryGreen">{accountName}</p>
            <p className="text-xs">{accountEmail}</p>
          </div>
        </div>
        <div className="flex gap-1">
          <span>
            <GoPackage size={22} />
          </span>
          <span>{noOfItems} items</span>
        </div>
        <div className="flex gap-1">
          <span>
            <MdDiscount size={22} />
          </span>
          {discount ? (
            <span>{discount} applied</span>
          ) : (
            <span>NO DISCOUND APPLIED</span>
          )}
        </div>
        <div className="flex gap-1">
          <span>NOTE: </span>
          <span>{note}</span>
        </div>
        <div className="flex justify-between">
          <button className="px-4 py-2 bg-primaryGreen text-white rounded-xs">
            View
          </button>
          <button className="px-4 py-2 bg-white border border-primaryGreen text-primaryGreen rounded-xs">
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}
