"use client"
import { useState } from "react"
import { FiUpload, FiX } from "react-icons/fi"
import { FormField } from "@/app/common/forms/form-field"

export default function ProductCreatePage() {
  const [productName, setProductName] = useState("")
  const [category, setCategory] = useState("")
  const [size, setSize] = useState("")
  const [color, setColor] = useState("")
  const [capacity, setCapacity] = useState("")
  const [unit, setUnit] = useState("")
  const [whatsInTheBox, setWhatsInTheBox] = useState("")
  const [digitalProduct, setDigitalProduct] = useState("")
  const [description, setDescription] = useState("")
  const [costPrice, setCostPrice] = useState("")
  const [sellingPrice, setSellingPrice] = useState("")
  const [currentStock, setCurrentStock] = useState("")
  const [lowStockAlert, setLowStockAlert] = useState("")
  const [sku, setSku] = useState("")
  const [productStatus, setProductStatus] = useState("Active")

  const categoryOptions = [
    { value: "Groceries", label: "Groceries" },
    { value: "Dairy", label: "Dairy" },
    { value: "Beverages", label: "Beverages" },
  ]

  const sizeOptions = [
    { value: "Small", label: "Small" },
    { value: "Medium", label: "Medium" },
    { value: "Large", label: "Large" },
  ]

  const colorOptions = [
    { value: "White", label: "White" },
    { value: "Brown", label: "Brown" },
    { value: "Red", label: "Red" },
  ]

  const unitOptions = [
    { value: "Ml", label: "Ml" },
    { value: "L", label: "L" },
    { value: "Kg", label: "Kg" },
    { value: "G", label: "G" },
  ]

  const digitalProductOptions = [
    { value: "Yes", label: "Yes" },
    { value: "No", label: "No" },
  ]

  const productStatusOptions = [
    { value: "Active", label: "Active" },
    { value: "Draft", label: "Draft" },
    { value: "Archived", label: "Archived" },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Product Header */}
        <div className="flex items-center justify-between pb-6 border-b border-gray-200 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">New Product</h1>
          </div>
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
            In Stock
          </span>
        </div>

        {/* Product Image Section */}
        <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 border-b border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Image</h2>
          <div className="flex flex-col items-center gap-4">
            <div className="w-full border-2 border-dashed border-gray-300 rounded-lg p-12 flex flex-col items-center justify-center bg-gray-50">
              <FiUpload className="h-12 w-12 text-gray-400 mb-2" />
              <p className="text-gray-500 text-sm">No image uploaded</p>
            </div>
            <button className="inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 border border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-500">
              <span className="mr-2">
                <FiUpload className="h-4 w-4" />
              </span>
              Upload Images
            </button>
          </div>
        </section>

        {/* Basic Information Section */}
        <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 border-b border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <FormField
                label="Product name"
                value={productName}
                onChange={setProductName}
                placeholder="eg. Jane's Jeans"
                isActive={true}
              />
            </div>
            <FormField
              label="Category"
              value={category}
              onChange={setCategory}
              type="select"
              options={categoryOptions}
              placeholder="Select a category"
              isActive={true}
            />
            <FormField
              label="Size"
              value={size}
              onChange={setSize}
              type="select"
              options={sizeOptions}
              placeholder="Select a size"
              isActive={true}
            />
            <FormField
              label="Capacity"
              value={capacity}
              onChange={setCapacity}
              placeholder="Enter the capacity"
              isActive={true}
            />
            <FormField
              label="Unit"
              value={unit}
              onChange={setUnit}
              type="select"
              options={unitOptions}
              placeholder="Select a unit"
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
                placeholder="Select an option"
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
              <p className="text-xs text-gray-500 mt-2">
                Provide a comprehensive description to help customers understand your product better. Include features,
                benefits, materials, dimensions, and care instructions.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 border-b border-gray-200 mb-8">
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
        <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 border-b border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Inventory Management</h2>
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
              <FormField label="SKU" value={sku} onChange={setSku} placeholder="Enter SKU number" isActive={true} />
            </div>
          </div>
        </section>

        {/* Product Status Section */}
        <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Status</h2>
          <FormField
            label=""
            value={productStatus}
            onChange={setProductStatus}
            type="select"
            options={productStatusOptions}
            isActive={true}
          />
        </section>

        {/* Footer Buttons */}
        <div className="flex justify-between gap-4 pt-8 border-t border-gray-200">
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 border border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-500">
            <span className="mr-2">
              <FiX className="h-4 w-4" />
            </span>
            Cancel
          </button>
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500">
            Save change
          </button>
        </div>
      </main>
    </div>
  )
}
