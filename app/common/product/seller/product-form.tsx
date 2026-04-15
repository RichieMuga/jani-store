"use client";

import { FiX, FiLoader } from "react-icons/fi";
import { FormField } from "@/app/common/forms/form-field";
import { ProductImageUpload } from "@/app/common/product/seller/product-image-upload";
import { ColorSelector } from "@/app/common/product/seller/color-selector";
import { SizeSelector } from "@/app/common/product/seller/size-selector";
import { FeatureManager } from "@/app/common/product/seller/feature-manager";

interface Props {
  // Form state
  productName: string;
  setProductName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  price: string;
  setPrice: (v: string) => void;
  stockQuantity: string;
  setStockQuantity: (v: string) => void;
  SKU: string;
  setSKU: (v: string) => void;
  isDigital: boolean;
  setIsDigital: (v: boolean) => void;
  lowStockThreshold: string;
  setLowStockThreshold: (v: string) => void;
  categoryId: string;
  setCategoryId: (v: string) => void;

  // Reference data
  categoryOptions: { value: string; label: string }[];
  loadingCategories: boolean;

  // Images
  images: any[];
  coverImageIndex: number;
  setCoverImageIndex: (v: number) => void;
  addImages: (files: FileList) => void;
  removeImage: (i: number) => void;
  updateCaption: (i: number, c: string) => void;

  // Colors
  colors: any[];
  selectedColors: any[];
  colorOptions: { value: string; label: string }[];
  loadingColors: boolean;
  addColor: (id: string) => void;
  removeColor: (id: string) => void;
  updateColorUnits: (id: string, u: number) => void;

  // Sizes
  sizes: any[];
  selectedSizes: any[];
  sizeOptions: { value: string; label: string }[];
  loadingSizes: boolean;
  addSize: (id: string) => void;
  removeSize: (id: string) => void;
  updateSizeUnits: (id: string, u: number) => void;

  // Features
  features: any[];
  addFeature: (n: string, v: string) => boolean;
  removeFeature: (id: string) => void;

  // Submit
  submitting: boolean;
  errors: Record<string, string>;
  onSubmit: () => void;
  onCancel: () => void;
}

export function ProductForm(props: Props) {
  const digitalOptions = [
    { value: "false", label: "Physical Product" },
    { value: "true", label: "Digital Product" },
  ];

  return (
    <div className="space-y-8">
      <ProductImageUpload
        images={props.images}
        coverImageIndex={props.coverImageIndex}
        onImagesAdd={props.addImages}
        onImageRemove={props.removeImage}
        onCaptionUpdate={props.updateCaption}
        onCoverSet={props.setCoverImageIndex}
        error={props.errors.images}
      />

      <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Basic Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <FormField
              label="Product Name *"
              value={props.productName}
              onChange={props.setProductName}
              placeholder="e.g., Premium Cotton T-Shirt"
              isActive={true}
            />
          </div>

          <FormField
            label="Category *"
            value={props.categoryId}
            onChange={props.setCategoryId}
            type="select"
            options={props.categoryOptions}
            placeholder={
              props.loadingCategories ? "Loading..." : "Select category"
            }
            isActive={!props.loadingCategories}
          />

          <FormField
            label="Product Type"
            value={props.isDigital.toString()}
            onChange={(v) => props.setIsDigital(v === "true")}
            type="select"
            options={digitalOptions}
            isActive={true}
          />

          <div className="md:col-span-2">
            <FormField
              label="Description"
              value={props.description}
              onChange={props.setDescription}
              type="textarea"
              placeholder="Enter product description..."
              rows={5}
              isActive={true}
            />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing</h2>
        <FormField
          label="Price *"
          value={props.price}
          onChange={props.setPrice}
          placeholder="0.00"
          type="text"
          isActive={true}
        />
      </section>

      <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Inventory</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Stock Quantity *"
            value={props.stockQuantity}
            onChange={props.setStockQuantity}
            placeholder="0"
            type="text"
            isActive={true}
          />
          <FormField
            label="Low Stock Threshold"
            value={props.lowStockThreshold}
            onChange={props.setLowStockThreshold}
            placeholder="10"
            type="text"
            isActive={true}
          />
          <div className="md:col-span-2">
            <FormField
              label="SKU"
              value={props.SKU}
              onChange={props.setSKU}
              placeholder="Enter SKU (optional)"
              isActive={true}
            />
          </div>
        </div>
      </section>

      <ColorSelector
        colors={props.colors}
        selectedColors={props.selectedColors}
        colorOptions={props.colorOptions}
        loading={props.loadingColors}
        onAdd={props.addColor}
        onRemove={props.removeColor}
        onUnitsChange={props.updateColorUnits}
      />

      <SizeSelector
        sizes={props.sizes}
        selectedSizes={props.selectedSizes}
        sizeOptions={props.sizeOptions}
        loading={props.loadingSizes}
        onAdd={props.addSize}
        onRemove={props.removeSize}
        onUnitsChange={props.updateSizeUnits}
      />

      <FeatureManager
        features={props.features}
        onAdd={props.addFeature}
        onRemove={props.removeFeature}
      />

      <div className="flex justify-between gap-4 pt-8 border-t border-gray-200">
        <button
          onClick={props.onCancel}
          disabled={props.submitting}
          className="inline-flex items-center px-6 py-3 border border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50 disabled:opacity-50"
        >
          <FiX className="h-4 w-4 mr-2" />
          Cancel
        </button>
        <button
          onClick={props.onSubmit}
          disabled={props.submitting}
          className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
        >
          {props.submitting ? (
            <>
              <FiLoader className="h-4 w-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            "Create Product"
          )}
        </button>
      </div>
    </div>
  );
}
