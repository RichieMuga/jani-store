"use client";

import { useState } from "react";
import { FaTimes, FaChevronUp, FaChevronDown } from "react-icons/fa"; // Using react-icons

// Define a more explicit type for the filters state
type ProductFilterState = {
  categories: {
    Computing: boolean;
    Electronics: boolean;
    Sports: boolean;
    "Home & Office": boolean;
    Beauty: boolean;
    Automobile: boolean;
  };
  size: {
    Small: boolean;
    Medium: boolean;
    Large: boolean;
    "Extra large": boolean;
  };
  color: {
    White: boolean;
    Blue: boolean;
    Red: boolean;
    Green: boolean;
    Black: boolean;
  };
  availability: {
    "In stock": boolean;
    "Low stock": boolean;
    "Out of stock": boolean;
  };
  productType: {
    Digital: boolean;
    Physical: boolean;
  };
};

export default function ProductFilterOptionsAdmin() {
  const [filters, setFilters] = useState<ProductFilterState>({
    categories: {
      Computing: false,
      Electronics: false,
      Sports: false,
      "Home & Office": false,
      Beauty: false,
      Automobile: false,
    },
    size: {
      Small: false,
      Medium: false,
      Large: false,
      "Extra large": false,
    },
    color: {
      White: false,
      Blue: false,
      Red: false,
      Green: false,
      Black: false,
    },
    availability: {
      "In stock": false,
      "Low stock": false,
      "Out of stock": false,
    },
    productType: {
      Digital: false,
      Physical: false,
    },
  });

  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    size: true,
    color: true,
    availability: true,
    productType: true,
  });

  const handleCheckboxChange = (
    sectionKey: keyof ProductFilterState,
    item: string,
  ) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [sectionKey]: {
        ...prevFilters[sectionKey],
        [item]: !(prevFilters[sectionKey] as any)[item],
      },
    }));
  };

  const handleClearAll = () => {
    const clearedFilters: ProductFilterState = {
      categories: {
        Computing: false,
        Electronics: false,
        Sports: false,
        "Home & Office": false,
        Beauty: false,
        Automobile: false,
      },
      size: {
        Small: false,
        Medium: false,
        Large: false,
        "Extra large": false,
      },
      color: {
        White: false,
        Blue: false,
        Red: false,
        Green: false,
        Black: false,
      },
      availability: {
        "In stock": false,
        "Low stock": false,
        "Out of stock": false,
      },
      productType: {
        Digital: false,
        Physical: false,
      },
    };
    setFilters(clearedFilters);
    console.log("Filters cleared:", clearedFilters);
  };

  const handleApplyFilters = () => {
    console.log("Applying filters:", filters);
    // In a real application, you would typically pass these filters up to a parent
    // component or dispatch them to a global state management system (e.g., Redux, Context API)
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const FilterSection = ({
    title,
    sectionKey,
    options,
  }: {
    title: string;
    sectionKey: keyof ProductFilterState;
    options: string[];
  }) => (
    <div className="py-4">
      <div
        className="flex justify-between items-center mb-2 cursor-pointer"
        onClick={() =>
          toggleSection(sectionKey as keyof typeof expandedSections)
        }
      >
        <h3 className="text-base font-semibold">{title}</h3>
        {expandedSections[sectionKey as keyof typeof expandedSections] ? (
          <FaChevronUp className="h-4 w-4 text-gray-600" />
        ) : (
          <FaChevronDown className="h-4 w-4 text-gray-600" />
        )}
      </div>
      {expandedSections[sectionKey as keyof typeof expandedSections] && (
        <div className="grid gap-2">
          {options.map((option) => (
            <label
              key={option}
              className="flex items-center gap-2 text-sm cursor-pointer"
            >
              <input
                type="checkbox"
                className="form-checkbox h-4 w-4 text-primaryGreen border-gray-300 rounded focus:ring-primaryGreen checked:bg-primaryGreen"
                checked={(filters[sectionKey] as any)[option]}
                onChange={() => handleCheckboxChange(sectionKey, option)}
              />
              {option}
            </label>
          ))}
        </div>
      )}
      <div className="border-b border-gray-200 mt-4"></div>
    </div>
  );

  return (
    <div className="w-full max-w-[425px] bg-white rounded-lg shadow-lg flex flex-col h-[90vh] max-h-[600px]">
      {/* Filter Sections */}
      <div className="flex-1 overflow-y-auto px-6">
        <FilterSection
          title="Categories"
          sectionKey="categories"
          options={[
            "Computing",
            "Electronics",
            "Sports",
            "Home & Office",
            "Beauty",
            "Automobile",
          ]}
        />
        <FilterSection
          title="Size"
          sectionKey="size"
          options={["Small", "Medium", "Large", "Extra large"]}
        />
        <FilterSection
          title="Color"
          sectionKey="color"
          options={["White", "Blue", "Red", "Green", "Black"]}
        />
        {/* The design shows 'Color' twice, I'll include it as is */}
        <FilterSection
          title="Color"
          sectionKey="color" // Re-using the same key for demonstration, in a real app this might be a different filter
          options={["White", "Blue", "Red"]} // Only these options for the second color section
        />
        <FilterSection
          title="Availability in stock"
          sectionKey="availability"
          options={["In stock", "Low stock", "Out of stock"]}
        />
        <FilterSection
          title="Product type"
          sectionKey="productType"
          options={["Digital", "Physical"]}
        />
      </div>
    </div>
  );
}
