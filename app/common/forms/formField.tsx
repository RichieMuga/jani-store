"use client";

import type { ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";

interface Option {
  value: string;
  label: string;
}

interface FormFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  isActive?: boolean;
  type?: "text" | "email" | "textarea" | "select";
  options?: Option[];
  onChange?: (value: string) => void;
  icon?: ReactNode;
  rows?: number;
  helperText?: string;
  rightElement?: ReactNode;
}

export function FormField({
  label,
  value,
  placeholder,
  isActive = false,
  type = "text",
  options = [],
  onChange,
  icon,
  rows = 3,
  helperText,
  rightElement,
}: FormFieldProps) {
  const baseClasses = "w-full px-4 py-3 rounded-lg border text-sm";
  const activeClasses =
    "border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500";
  const inactiveClasses =
    "border-darkGray bg-lightGray text-darkGray cursor-not-allowed";

  const renderInput = () => {
    const inputClasses = `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;

    switch (type) {
      case "textarea":
        return (
          <textarea
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={!isActive}
            rows={rows}
            className={`${inputClasses} resize-none`}
          />
        );

      case "select":
        return (
          <div className="relative">
            <select
              value={value}
              onChange={(e) => onChange?.(e.target.value)}
              disabled={!isActive}
              className={`${inputClasses} appearance-none pr-10`}
            >
              {placeholder && <option value="">{placeholder}</option>}
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        );

      default:
        return (
          <input
            type={type}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={!isActive}
            className={inputClasses}
          />
        );
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        {rightElement ? (
          <div className="flex gap-2">
            <div className="flex-1 relative">
              {renderInput()}
              {icon && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  {icon}
                </div>
              )}
            </div>
            {rightElement}
          </div>
        ) : (
          <>
            {renderInput()}
            {icon && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                {icon}
              </div>
            )}
          </>
        )}
      </div>
      {!isActive && <p className="text-xs text-darkGray">(read only)</p>}
      {helperText && <p className="text-xs text-gray-500">{helperText}</p>}
    </div>
  );
}
