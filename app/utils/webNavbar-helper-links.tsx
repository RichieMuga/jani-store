import { FaHeart } from "react-icons/fa";
import { RiCouponLine } from "react-icons/ri";

export const menuLinks = [
  {
    href: "/wishlist",
    label: "wishlist",
    icon: <FaHeart color="#00575D" size={20} />,
  },
  {
    href: "/coupons",
    label: "coupons",
    icon: <RiCouponLine size={20} />,
  },
  {
    href: "/seller/dashboard",
    label: "Sell",
  },
  {
    href: "/customer-care",
    label: "Customer Care",
  },
  {
    href: "/products/todays-deals",
    label: "Today's deals",
  },
  {
    href: "/products/popular",
    label: "Popular this week",
  },
];

