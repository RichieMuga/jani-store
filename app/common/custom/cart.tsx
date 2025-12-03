"use client";

import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MdOutlineShoppingCart } from "react-icons/md";
import { RootState } from "@/lib/frontend/store";
import { setCart, setLoading as setCartLoading, setError } from "@/lib/frontend/features/custom/cartSlice";

export default function Cart() {
  const dispatch = useDispatch();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const user = useSelector((state: RootState) => state.user);
  const cart = useSelector((state: RootState) => state.cartCustom);

  const handleCartClick = async () => {
    if (!user.isAuthenticated) {
      router.push('/auth/signup');
      return;
    }

    setIsLoading(true);
    dispatch(setCartLoading(true));

    try {
      const response = await fetch('/api/cart?page=1&limit=10');
      
      if (!response.ok) {
        throw new Error('Failed to fetch cart');
      }

      const { data } = await response.json();
      dispatch(setCart(data));
      router.push(`/cart/${data.id}`);
    } catch (error) {
      console.error('Error fetching cart:', error);
      dispatch(setError('Failed to load cart'));
    } finally {
      setIsLoading(false);
      dispatch(setCartLoading(false));
    }
  };

  // Display count with 9+ limit
  const displayCount = cart.itemCount > 9 ? '9+' : cart.itemCount;

  return (
    <button
      onClick={handleCartClick}
      disabled={isLoading}
      className="relative flex gap-1 items-center hover:text-gray-600 transition-colors disabled:opacity-50"
    >
      <div className="relative">
        <MdOutlineShoppingCart size={24} />
        {cart.itemCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-primaryOrange text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center">
            {displayCount}
          </span>
        )}
      </div>
      <span>Cart</span>
    </button>
  );
}
