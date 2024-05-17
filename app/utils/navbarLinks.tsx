import { FaUser } from "react-icons/fa";
import { IoCube } from "react-icons/io5";
import { IoMdSettings } from "react-icons/io";
import { RiCoupon2Fill } from "react-icons/ri";
import { IoMdHelpCircleOutline } from "react-icons/io";
import { FaHeart } from "react-icons/fa";


export const topCategories = [
    {
        name: "Beauty",
        path: "/"
    },
    {
        name: "Electronics",
        path: "/about"
    },
    {
        name: "Phones & Tablets",
        path: "/contact"
    },
    {
        name: "Health & Personal Care",
        path: "/health&personalcare"
    },
    {
        name: "Home & Office",
        path: "/home&office"
    },
    {
        name: "Baby Products",
        path: "/babyproducts"
    },
    {
        name: "Fashion",
        path: "/fashion"
    }
];

export const credentialLinks = [
    {
        name: "Login",
        path: "/login"
    },
    {
        name: "Register",
        path: "/register"
    }
];

export const accountLinks = [
    {
        name: "My Account",
        path: "/myaccount",
        icon: <FaUser size={25} />
    },
    {
        name: "Orders",
        path: "/orders",
        icon: <IoCube size={25} />
    },
    {
        name: "Settings",
        path: "/settings",
        icon: <IoMdSettings size={25} />
    },
    {
        name: "Voucher",
        path: "/vouchers",
        icon: <RiCoupon2Fill size={25} />
    },
    {
        name: "Help",
        path: "/help",
        icon: <IoMdHelpCircleOutline size={25} />
    },
    {
        name: "Saved Items",
        path: "/saveditems",
        icon: <FaHeart size={25} />
    }
];