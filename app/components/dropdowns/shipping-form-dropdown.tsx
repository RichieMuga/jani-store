import React from 'react';
import { IoMdArrowDropdown } from 'react-icons/io';

interface ShippingDropdownProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value:string) => void;
}

export default function ShippingDropdown({ label, options, value, onChange }: ShippingDropdownProps) {
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value);
  };
  return (
    <div className="relative text-sm">
      <label className="block text-sm mb-1" htmlFor={label}>
        {label} <span className="text-red">*</span>
      </label>
      <div className="relative">
        <select
          id={label}
          value={value}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white border border-primaryGreen rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option className='text-sm' value="">Select {label}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
          <IoMdArrowDropdown size={20} />
        </div>
      </div>
    </div>
  );
}
