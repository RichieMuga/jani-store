"use client";

import React, { useState, ChangeEvent } from "react";

interface SaveCardCheckboxProps {
  id?: string;
  name?: string;
  className?: string;
  onChange?: (checked: boolean) => void;
}

const SaveCardCheckbox: React.FC<SaveCardCheckboxProps> = ({
  id = "saveCard",
  name = "saveCard",
  className = "",
  onChange,
}) => {
  const [isChecked, setIsChecked] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newCheckedState = e.target.checked;
    setIsChecked(newCheckedState);
    if (onChange) {
      onChange(newCheckedState);
    }
  };

  return (
    <div className={`flex items-center ${className}`}>
      <input
        type="checkbox"
        id={id}
        name={name}
        checked={isChecked}
        onChange={handleChange}
        className="form-checkbox h-5 w-5 text-blue-600 transition duration-150 ease-in-out"
      />
      <label htmlFor={id} className="ml-2 block text-sm text-gray-900">
        Securely save this card for my later purchase
      </label>
    </div>
  );
};

export default SaveCardCheckbox;
