"use client"

import { FaAngleUp, FaAngleDown } from "react-icons/fa";

import { useAppSelector, useAppDispatch } from '@/lib/frontend/hooks/hook';
import { toggleDropdown, setQuantity } from '@/lib/frontend/features/dropdowns/quantitySlice';

export default function QuantityDropdown() {
  const { quantity, isOpen } = useAppSelector((state) => state.quantity);
  const dispatch = useAppDispatch();

  const handleToggleDropdown = () => dispatch(toggleDropdown());

  const quantities = [1, 2, 3];

  const handleQuantitySelect = (selectedQuantity: number) => {
    dispatch(setQuantity(selectedQuantity));
  };

  return (
    <div className="relative w-64 border rounded-lg shadow-md">
      <div
        onClick={handleToggleDropdown}
        className="flex justify-between items-center p-2 cursor-pointer"
      >
        <span>Quantity: {quantity}</span>
        {isOpen ? <FaAngleUp /> : <FaAngleDown />}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 w-full border rounded-b-lg bg-white shadow-lg z-10">
          {quantities.map((qty) => (
            <div
              key={qty}
              onClick={() => handleQuantitySelect(qty)}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
            >
              {qty}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
