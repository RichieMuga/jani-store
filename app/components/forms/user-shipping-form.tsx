'use client';
import { useState } from "react";
import ShippingDropdown from "@/app/components/dropdowns/shipping-form-dropdown";
import NameInput from "@/app/components/input/form-nameInput";
import CustomPhoneInput from "@/app/components/input/form-input-mobilenumber";
import TextBoxInput from "@/app/components/input/form-textboxfield";
import OrangeBtn from "@/app/components/buttons/orangeBtn";

export default function ShippingForm() {
  const [city, setCity] = useState<string>('');
  const [region, setRegion] = useState<string>('');

  // Example options - replace with your actual options
  const cityOptions: string[] = ['New York', 'Los Angeles', 'Chicago', 'Houston'];
  const regionOptions: string[] = ['North', 'South', 'East', 'West'];

  const handleCityChange = (value: string) => {
    setCity(value);
  };

  const handleRegionChange = (value: string) => {
    setRegion(value);
  };

  return (
    <section className="flex justify-center items-center py-4 flex-col">
      <form className="w-full max-w-2xl px-4 flex flex-col justify-center">
        <div className="flex flex-wrap -mx-2 md:text-sm">
          <NameInput
            label="First Name"
            id="firstName"
            placeholder="Enter first name..."
          />
          <NameInput
            label="Last Name"
            id="lastName"
            placeholder="Enter last name..."
          />
          <div className="w-full px-2 mb-4">
            <label className="block text-sm mb-1" htmlFor="address">
              Address <span className="text-red">*</span>
            </label>
            <input
              id="address"
              type="text"
              className="w-full px-3 py-2 text-sm border border-primaryGreen rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter address..."
            />
          </div>
          <div className="w-full sm:w-1/2 px-2 mb-4">
            <ShippingDropdown
              label="City"
              options={cityOptions}
              value={city}
              onChange={handleCityChange}
            />
          </div>
          <div className="w-full sm:w-1/2 px-2 mb-4">
            <ShippingDropdown
              label="Region"
              options={regionOptions}
              value={region}
              onChange={handleRegionChange}
            />
          </div>
          <div className="w-full sm:w-1/2 px-2 mb-4">
            <CustomPhoneInput />
          </div>
          <div className="w-full px-2 mb-4">
            <TextBoxInput
              label="Additional Information"
              id="additional-info"
              placeholder="Enter additional information"
            />
          </div>
        </div>
        <div className="flex justify-center md:justify-end px-2 mt-4">
          <OrangeBtn btnText="Submit" />
        </div>
      </form>
      <div className="flex justify-center md:justify-end px-2 mt-4">
        <p className="underline text-primaryGreen">Return to cart</p>
      </div>
    </section>
  );
}

