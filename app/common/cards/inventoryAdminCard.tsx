"use client";

import Image from "next/image";
import { FiEye, FiMinus, FiPlus, FiMoreVertical } from "react-icons/fi";
import { useDispatch } from "react-redux";

import { toggleInventoryModal } from "@/lib/frontend/features/modals/inventoryModal";
import ManageStockModal from "@/app/common/modals/ManageStockInventoryModal";

export interface InventoryCardProps {
  name: string;
  sku: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
  category: string;
  lastRestocked: string;
  currentUnits: number;
  totalUnits: number;
  price: number;
  imageUrl: string;
}

export default function InventoryCard({
  name,
  sku,
  status,
  category,
  lastRestocked,
  currentUnits,
  totalUnits,
  price,
  imageUrl,
}: InventoryCardProps) {
  const stockPercentage = (currentUnits / totalUnits) * 100;
  const progressBarColor =
    stockPercentage > 20 ? "bg-primaryGreen" : "bg-customRed";

  const dispatch = useDispatch();

  const handleToggleInventoryToggleModal = () => {
    dispatch(toggleInventoryModal());
  };

  return (
    <div className="flex items-start gap-4 py-4">
      <Image
        src={imageUrl || "/sminnof.jpg"}
        alt={name}
        width={64}
        height={64}
        className="rounded-md object-cover w-16 h-16"
      />
      <div className="flex-1 grid gap-1">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">{name}</h3>
          <FiMoreVertical className="w-5 h-5 text-gray-500 cursor-pointer" />
        </div>
        <p className="text-sm text-gray-500">SKU: {sku}</p>
        <div className="flex items-center gap-2 text-sm">
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-medium ${status === "In Stock"
                ? "bg-primaryGreen-light text-primaryGreen"
                : status === "Low Stock"
                  ? "bg-customOrange/20 text-customOrange"
                  : "bg-customRed/20 text-customRed"
              }`}
          >
            {status}
          </span>
          <span className="text-gray-500">{category}</span>
        </div>
        <p className="text-sm text-gray-500">Last restocked: {lastRestocked}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="flex flex-col gap-2">
            <button className="flex items-center gap-1 px-3 py-1.5 border border-darkGray rounded-md text-sm font-medium hover:bg-lightGray transition-colors">
              <FiEye className="w-4 h-4" />
              View
            </button>
            <button
              className="flex items-center gap-1 px-3 py-1.5 border border-red text-red rounded-md text-sm font-medium hover:bg-red/10 transition-colors"
              onClick={handleToggleInventoryToggleModal}
            >
              <FiMinus className="w-4 h-4" color="#EB5F4D" />
              Reduce
            </button>
            <button
              className="flex items-center gap-1 px-3 py-1.5 border border-primaryGreen text-primaryGreen rounded-md text-sm font-medium hover:bg-primaryGreen/10 transition-colors"
              onClick={handleToggleInventoryToggleModal}
            >
              <FiPlus className="w-4 h-4" />
              Restock
            </button>
          </div>
          <div className="text-right">
            <p className="font-semibold text-lg">{currentUnits} units</p>
            <p className="text-sm text-gray-500">
              KES {price.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="mt-2">
          <p className="text-sm text-gray-500 mb-1">stock level</p>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className={`${progressBarColor} h-2.5 rounded-full`}
              style={{ width: `${stockPercentage}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 text-right mt-1">
            {currentUnits}/{totalUnits} units
          </p>
        </div>
      </div>
      <div>
        <ManageStockModal />
      </div>
    </div>
  );
}
