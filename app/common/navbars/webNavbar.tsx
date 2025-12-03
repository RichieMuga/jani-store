"use client";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Image from "next/image";
import Link from "next/link"
import SearchWebNavbar from "@/app/common/search/searchWebNavbar";
import AccountDropdown from "@/app/common/dropdowns/accounts-nav-dropdown";
import HelpDropdown from "@/app/common/dropdowns/help-nav-dropdown";
import Cart from "@/app/common/custom/cart";
import WebNavBarHelper from "@/app/common/navbars/webNavbar-helper";
import { RootState } from "@/lib/frontend/store";
import { setUser, clearUser } from "@/lib/frontend/features/user/userSlice";
import { setCart } from "@/lib/frontend/features/custom/cartSlice";

export default function WebNavbar() {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  // Fetch user data on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/user/me');
        if (response.ok) {
          const { data } = await response.json();
          dispatch(setUser(data));
        } else {
          dispatch(clearUser());
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        dispatch(clearUser());
      }
    };

    fetchUser();
  }, [dispatch]);

  // Fetch cart data when user is authenticated
  useEffect(() => {
    const fetchCart = async () => {
      if (!user.isAuthenticated) {
        return;
      }

      try {
        const response = await fetch('/api/cart?page=1&limit=10');
        
        if (response.ok) {
          const { data } = await response.json();
          dispatch(setCart(data));
        }
      } catch (error) {
        console.error('Error fetching cart:', error);
      }
    };

    if (user.isAuthenticated) {
      fetchCart();
    }
  }, [user.isAuthenticated, dispatch]);

  // Get display name - prioritize firstName, then name, then email
  const displayName = user.firstName || user.name || (user.email ? user.email.split('@')[0] : null);

  return (
    <nav>
      <div className="hidden lg:flex justify-between items-center px-8">
        <Link href="/">
          <Image src="/jani_logo.svg" alt="jani store" width={132} height={36} />
        </Link>
        <SearchWebNavbar />
        <div className="flex justify-between gap-6 items-center">
          {user.isAuthenticated && displayName && (
            <span className="text-sm text-gray-700">
              Hi, <span className="font-semibold">{displayName}</span>
            </span>
          )}
          <AccountDropdown />
          <HelpDropdown />
          <Cart />
        </div>
      </div>
      <WebNavBarHelper />
    </nav>
  );
}
