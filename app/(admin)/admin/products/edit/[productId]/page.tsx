"use client";

import type React from "react";

import { useState } from "react";
import Image from "next/image";
import { FiMenu, FiChevronRight, FiUser, FiUpload, FiX } from "react-icons/fi";

import { FormField } from "@/app/components/forms/form-field";

export default function ProductEditAdminPage() {
  const [productName, setProductName] = useState("Sapins milk");
  const [category, setCategory] = useState("Groceries");
  const [size, setSize] = useState("Small");
  const [color, setColor] = useState("White");
  const [capacity, setCapacity] = useState("Enter the capacity");
  const [unit, setUnit] = useState("Ml");
  const [whatsInTheBox, setWhatsInTheBox] = useState("Eg. 2 bottles, 1 pack");
  const [digitalProduct, setDigitalProduct] = useState("No");
  const [description, setDescription] = useState("Enter product description");
  const [costPrice, setCostPrice] = useState("0.00");
  const [sellingPrice, setSellingPrice] = useState("0.00");
  const [currentStock, setCurrentStock] = useState("0");
  const [lowStockAlert, setLowStockAlert] = useState("0");
  const [sku, setSku] = useState("Enter SKU");
  const [productStatus, setProductStatus] = useState("Active");

  const categoryOptions = [
    { value: "Groceries", label: "Groceries" },
    { value: "Dairy", label: "Dairy" },
    { value: "Beverages", label: "Beverages" },
  ];

  const sizeOptions = [
    { value: "Small", label: "Small" },
    { value: "Medium", label: "Medium" },
    { value: "Large", label: "Large" },
  ];

  const colorOptions = [
    { value: "White", label: "White" },
    { value: "Brown", label: "Brown" },
    { value: "Red", label: "Red" },
  ];

  const unitOptions = [
    { value: "Ml", label: "Ml" },
    { value: "L", label: "L" },
    { value: "Kg", label: "Kg" },
    { value: "G", label: "G" },
  ];

  const digitalProductOptions = [
    { value: "Yes", label: "Yes" },
    { value: "No", label: "No" },
  ];

  const productStatusOptions = [
    { value: "Active", label: "Active" },
    { value: "Draft", label: "Draft" },
    { value: "Archived", label: "Archived" },
  ];

  // Removed CustomButton component definition

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Product Header */}
        <div className="flex items-center justify-between pb-6 border-b border-gray-200 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Sapins milk</h1>
            <p className="text-sm text-gray-500">SKU: MLK001</p>
          </div>
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
            In Stock
          </span>
        </div>

        {/* Product Image Section */}
        <section className="pb-8 border-b border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Product Image
          </h2>
          <div className="flex flex-col items-center gap-4">
            <Image
              src="/images/sminnof.jpg"
              alt="Sapins Milk Product"
              width={200}
              height={200}
              className="rounded-lg border border-gray-200 p-4"
            />
            <button className="inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 border border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-500">
              <span className="mr-2">
                <FiUpload className="h-4 w-4" />
              </span>
              Upload another Image
            </button>
          </div>
        </section>

        {/* Basic Information Section */}
        <section className="pb-8 border-b border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Basic information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <FormField
                label="Product name"
                value={productName}
                onChange={setProductName}
                isActive={false} // As per image, this field is read-only
              />
            </div>
            <FormField
              label="Category"
              value={category}
              onChange={setCategory}
              type="select"
              options={categoryOptions}
              isActive={true}
            />
            <FormField
              label="Color"
              value={color}
              onChange={setColor}
              type="select"
              options={colorOptions}
              isActive={true}
            />
            <FormField
              label="Size"
              value={size}
              onChange={setSize}
              type="select"
              options={sizeOptions}
              isActive={true}
            />
            <FormField
              label="Unit"
              value={unit}
              onChange={setUnit}
              type="select"
              options={unitOptions}
              isActive={true}
            />
            <FormField
              label="Capacity"
              value={capacity}
              onChange={setCapacity}
              placeholder="Enter the capacity"
              isActive={true}
            />
            <div className="md:col-span-2">
              <FormField
                label="What's in the box"
                value={whatsInTheBox}
                onChange={setWhatsInTheBox}
                placeholder="Eg. 2 bottles, 1 pack"
                isActive={true}
              />
            </div>
            <div className="md:col-span-2">
              <FormField
                label="Digital Product"
                value={digitalProduct}
                onChange={setDigitalProduct}
                type="select"
                options={digitalProductOptions}
                isActive={true}
              />
            </div>
            <div className="md:col-span-2">
              <FormField
                label="Description"
                value={description}
                onChange={setDescription}
                type="textarea"
                placeholder="Enter product description"
                rows={5}
                isActive={true}
              />
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="pb-8 border-b border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              label="Cost price"
              value={costPrice}
              onChange={setCostPrice}
              placeholder="0.00"
              type="text"
              isActive={true}
            />
            <FormField
              label="Selling Price"
              value={sellingPrice}
              onChange={setSellingPrice}
              placeholder="0.00"
              type="text"
              isActive={true}
            />
          </div>
        </section>

        {/* Inventory Management Section */}
        <section className="pb-8 border-b border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Inventory Management
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              label="Current stock"
              value={currentStock}
              onChange={setCurrentStock}
              placeholder="0"
              type="text"
              isActive={true}
            />
            <FormField
              label="Low stock alert"
              value={lowStockAlert}
              onChange={setLowStockAlert}
              placeholder="0"
              type="text"
              isActive={true}
            />
            <div className="md:col-span-2">
              <FormField
                label="SKU"
                value={sku}
                onChange={setSku}
                placeholder="Enter SKU"
                isActive={true}
              />
            </div>
          </div>
        </section>

        {/* Product Status Section */}
        <section className="pb-8 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Product Status
          </h2>
          <FormField
            label="" // Label is empty as per image
            value={productStatus}
            onChange={setProductStatus}
            type="select"
            options={productStatusOptions}
            isActive={true}
          />
        </section>

        {/* Footer Buttons */}
        <div className="flex justify-between gap-4 pt-8 border-t border-gray-200">
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 border border-primaryGreen text-primaryGreen hover:bg-emerald-50 focus:ring-emerald-500">
            <span className="mr-2">
              <FiX className="h-4 w-4" />
            </span>
            Cancel edit
          </button>
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 bg-primaryGreen text-white hover:bg-emerald-700 focus:ring-emerald-500">
            Save changes
          </button>
        </div>
      </main>
    </div>
  );
}
