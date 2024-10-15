import { FaHeart } from "react-icons/fa";
import { RiCouponLine } from "react-icons/ri";

export const menuLinks = [
  {
    href: "/saved",
    label: "saved",
    icon: <FaHeart color="#00575D" size={20} />,
  },
  {
    href: "/coupons",
    label: "coupons",
    icon: <RiCouponLine size={20} />,
  },
  {
    href: "/sell",
    label: "Sell",
  },
  {
    href: "/customer-care",
    label: "Customer Care",
  },
  {
    href: "/todays-deals",
    label: "Today's deals",
  },
  {
    href: "/popular",
    label: "Popular this week",
  },
];

