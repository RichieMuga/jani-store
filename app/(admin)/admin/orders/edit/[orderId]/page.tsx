"use client";

import { useState } from "react";
import { FiSave, FiX, FiMenu, FiUser } from "react-icons/fi";
import { FormField } from "@/app/components/forms/formField";
import { OrderEditCard } from "@/app/components/cards/orderEditAdminCard";

export default function OrderEdit() {
  const [deliveryNote, setDeliveryNote] = useState("Leave at the doorstep");
  const [discountAmount, setDiscountAmount] = useState("");
  const [discountType, setDiscountType] = useState("%");

  const discountTypeOptions = [
    { value: "%", label: "%" },
    { value: "KES", label: "KES" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="p-4">
        {/* Page Title */}
        <h1 className="text-xl font-semibold mb-6">Order #1 - Edit order</h1>
        {/* Action Buttons */}
        <div className="flex justify-between text-sm mb-6">
          <button className="flex items-center gap-2 bg-primaryGreen text-white px-2 py-4 rounded-lg font-medium hover:bg-teal-700 transition-colors">
            <FiSave className="w-4 h-4" />
            Save change
          </button>
          <button className="flex items-center gap-2 border border-gray-300 text-gray-700 px-2 py-4 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            <FiX className="w-4 h-4" />
            Cancel edit
          </button>
        </div>

        <hr className="border-gray-200 mb-6" />

        {/* Customer Info */}
        <div className="space-y-6 mb-8">
          <h2 className="text-lg font-semibold">Customer info</h2>

          <FormField label="Name" value="Richie M." isActive={false} />

          <FormField
            label="Email"
            value="richiemugambi4@gmail.com"
            type="email"
            isActive={false}
          />
        </div>

        <hr className="border-gray-200 mb-6" />

        {/* Delivery Info */}
        <div className="space-y-6 mb-8">
          <h2 className="text-lg font-semibold">Delivery Info</h2>

          <FormField
            label="Delivery mode:"
            value="Motorbike KCW 123X"
            isActive={false}
          />

          <FormField label="ETA:" value="Motorbike KCW 123X" isActive={false} />

          <FormField
            label="Note:"
            value={deliveryNote}
            type="textarea"
            isActive={true}
            onChange={setDeliveryNote}
          />
        </div>

        <hr className="border-gray-200 mb-6" />

        {/* Price Discount */}
        <div className="space-y-6 mb-8">
          <h2 className="text-lg font-semibold">Price discount</h2>

          <FormField label="Price:" value="KES 190" isActive={false} />

          <FormField
            label="Discount:"
            value={discountAmount}
            placeholder="Amount"
            isActive={true}
            onChange={setDiscountAmount}
            rightElement={
              <FormField
                label=""
                value={discountType}
                type="select"
                options={discountTypeOptions}
                isActive={true}
                onChange={setDiscountType}
              />
            }
          />
        </div>

        <hr className="border-gray-200 mb-6" />

        {/* Items */}
        <div className="space-y-6 mb-8">
          <div>
            <h2 className="text-lg font-semibold">Items</h2>
            <p className="text-sm text-gray-500">
              (item names, quantities, and prices are read-only)
            </p>
          </div>

          <div className="space-y-3">
            <OrderEditCard
              name="Milk 500ml"
              quantity={2}
              price="50 KES"
              isReadOnly={true}
            />
            <OrderEditCard
              name="Milk 500ml"
              quantity={2}
              price="50 KES"
              isReadOnly={true}
            />
          </div>
        </div>

        <hr className="border-gray-200 mb-6" />

        {/* Bottom Action Buttons */}
        <div className="flex justify-between text-sm mb-6">
          <button className="flex items-center gap-2 bg-primaryGreen text-white px-2 py-4 rounded-lg font-medium hover:bg-teal-700 transition-colors">
            <FiSave className="w-4 h-4" />
            Save change
          </button>
          <button className="flex items-center gap-2 border border-gray-300 text-gray-700 px-2 py-4 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            <FiX className="w-4 h-4" />
            Cancel edit
          </button>
        </div>
      </div>
    </div>
  );
}
