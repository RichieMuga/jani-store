"use client";

import Image from "next/image";
import { FaBox, FaTimes, FaPlus, FaMinus } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { RootState } from "@/lib/frontend/store";
import {
  toggleInventoryModal,
  setActiveTab,
} from "@/lib/frontend/features/modals/inventoryModal";

export default function ManageStockModal() {
  const dispatch = useDispatch();
  const isOpen = useSelector(
    (state: RootState) => state.inventoryModal.isModalOpen,
  );
  const activeTab = useSelector(
    (state: RootState) => state.inventoryModal.activeTab,
  );

  const handleSetActiveTab = (tab: "add" | "reduce") => {
    dispatch(setActiveTab(tab));
  };

  const handleClose = () => {
    dispatch(toggleInventoryModal());
  };
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] p-0">
        <DialogHeader className="p-6 pb-4 border-b relative">
          <div className="flex items-center gap-2">
            {/* Replaced Package with FaBox */}
            <FaBox className="w-5 h-5 text-gray-600" />
            <DialogTitle className="text-lg font-semibold">
              Manage stock
            </DialogTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 rounded-full"
            onClick={handleClose}
            aria-label="Close"
          >
            {/* Replaced X with FaTimes */}
            <FaTimes className="h-5 w-5" />
          </Button>
        </DialogHeader>
        <div className="p-6 space-y-6">
          {/* Product Info Card */}
          <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg">
            <Image
              src="/placeholder.svg?height=64&width=64"
              alt="Del monte Juice"
              width={64}
              height={64}
              className="rounded-md object-cover"
            />
            <div>
              <h3 className="font-semibold text-base">Del monte Juice</h3>
              <p className="text-sm text-gray-500">SKU: JCE</p>
              <p className="text-sm text-gray-500">Current Stock: 9 units</p>
            </div>
          </div>

          {/* Toggle Buttons */}
          <div className="flex bg-gray-100 rounded-lg overflow-hidden">
            <Button
              className={`flex-1 py-2 rounded-l-lg rounded-r-none ${activeTab === "add"
                  ? "bg-teal-700 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              onClick={() => handleSetActiveTab("add")}
            >
              {/* Replaced Plus with FaPlus */}
              <FaPlus className="w-4 h-4 mr-2" /> Add stock
            </Button>
            <Button
              className={`flex-1 py-2 rounded-r-lg rounded-l-none ${activeTab === "reduce"
                  ? "bg-teal-700 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              onClick={() => handleSetActiveTab("reduce")}
            >
              {/* Replaced Minus with FaMinus */}
              <FaMinus className="w-4 h-4 mr-2" /> Reduce Stock
            </Button>
          </div>

          {/* Form Fields */}
          {activeTab === "add" ? (
            <div className="space-y-4">
              <div>
                <Label
                  htmlFor="quantity-add"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Quantity to add <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="quantity-add"
                  type="number"
                  placeholder="Enter product quantity"
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="supplier"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Enter Supplier
                </Label>
                <Input
                  id="supplier"
                  placeholder="Enter Supplier name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="cost-per-unit"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Cost Per Unit
                </Label>
                <Input
                  id="cost-per-unit"
                  type="number"
                  placeholder="Enter Supplier name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="notes-add"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Notes
                </Label>
                <Textarea
                  id="notes-add"
                  placeholder="Add any notes about this restock"
                  className="mt-1 min-h-[80px]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label
                  htmlFor="quantity-reduce"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Enter Quantity to reduce{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="quantity-reduce"
                  type="number"
                  placeholder="Enter product quantity to reduce"
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="reason-reduction"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Reason for reduction <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="reason-reduction"
                  placeholder="Select Reason"
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="notes-reduce"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Notes
                </Label>
                <Textarea
                  id="notes-reduce"
                  placeholder="Add any notes about this restock"
                  className="mt-1 min-h-[80px]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-between gap-3 p-6 pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          {activeTab === "add" ? (
            <Button className="bg-primaryGreen hover:bg-teal-800 text-white">
              {/* Replaced Plus with FaPlus */}
              <FaPlus className="w-4 h-4 mr-2" /> Add Stock
            </Button>
          ) : (
            <Button className="bg-red hover:bg-red-600 text-white">
              {/* Replaced Minus with FaMinus */}
              <FaMinus className="w-4 h-4 mr-2" /> Reduce Stock
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
