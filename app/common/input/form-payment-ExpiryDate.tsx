"use client";

import React, { useState, ChangeEvent } from "react";

interface ExpiryDateInputProps {
  label?: string;
  id?: string;
  name?: string;
  required?: boolean;
  className?: string;
}

const ExpiryDateInput: React.FC<ExpiryDateInputProps> = ({
  label = "Expiry Date",
  id = "expiryDate",
  name = "expiryDate",
  required = false,
  className = "",
}) => {
  const [expiry, setExpiry] = useState<string>("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, ""); // Remove non-digits

    if (input.length > 4) {
      input = input.slice(0, 4);
    }

    if (input.length > 2) {
      input = input.slice(0, 2) + "/" + input.slice(2);
    }

    setExpiry(input);
  };

  return (
    <div className={className}>
      <label className="block text-sm mb-1 flex justify-between" htmlFor={id}>
        <span className="font-semibold">{label}</span>
        <p>Required</p>
      </label>
      <input
        type="text"
        id={id}
        name={name}
        value={expiry}
        onChange={handleChange}
        placeholder="MM/YY"
        required={required}
        maxLength={5}
        className="w-full placeholder:font-semibold border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
};

export default ExpiryDateInput;
