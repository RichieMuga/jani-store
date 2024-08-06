"use client";

import React, { useState, ChangeEvent } from "react";

interface CVVInputProps {
  label?: string;
  id?: string;
  name?: string;
  required?: boolean;
  className?: string;
}

const CVVInput: React.FC<CVVInputProps> = ({
  label = "CVV/CVC",
  id = "cvv",
  name = "cvv",
  required = false,
  className = "",
}) => {
  const [cvv, setCVV] = useState<string>("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, ""); // Remove non-digits

    if (input.length > 3) {
      input = input.slice(0, 3);
    }

    setCVV(input);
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
        value={cvv}
        onChange={handleChange}
        placeholder="123"
        required={required}
        maxLength={4}
        className="w-full placeholder:font-semibold border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
};

export default CVVInput;
