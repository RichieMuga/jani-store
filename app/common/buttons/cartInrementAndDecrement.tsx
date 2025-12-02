"use client"

import { FaMinus, FaPlus } from 'react-icons/fa';
import { useAppSelector, useAppDispatch } from '@/lib/frontend/hooks/hook';
import { 
  incrementQuantity, 
  decrementQuantity 
} from '@/lib/frontend/features/buttons/cartSliceButton';

export default function CartQuantityCounter() {
  const quantity = useAppSelector((state) => state.cart.quantity);
  const dispatch = useAppDispatch();

  const increment = () => dispatch(incrementQuantity());
  const decrement = () => dispatch(decrementQuantity());

  return (
    <div className="max-w-xs">
      <label htmlFor="quantity-input" className="block mb-2 text-sm font-medium text-gray-900">
        Quantity:
      </label>
      <div className="relative flex items-center max-w-[8rem]">
        <button
          type="button"
          onClick={decrement}
          className="bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-l-lg p-1 h-6 focus:ring-gray-100 focus:ring-2 focus:outline-none"
        >
          <FaMinus className="w-3 h-3 text-gray-900" />
        </button>
        <input
          type="text"
          id="quantity-input"
          className="bg-gray border-1 border-primaryGreen h-6 text-center text-black text-sm focus:ring-green-500 focus:border-blue-500 block w-full py-1"
          value={quantity}
          readOnly
        />
        <button
          type="button"
          onClick={increment}
          className="bg-primaryGreen text-white hover:bg-gray hover:text-black border border-gray-300 rounded-r-lg p-1 h-6 focus:ring-gray-100 focus:ring-2 focus:outline-none"
        >
          <FaPlus className="w-2 h-2 text-gray-900" />
        </button>
      </div>
    </div>
  );
}
