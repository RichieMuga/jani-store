"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import {
  FaBox,
  FaChartLine,
  FaHistory,
  FaUsers,
  FaExclamationTriangle,
  FaCheckCircle,
  FaArrowUp,
  FaRegEdit,
  FaEye,
  FaArchive,
  FaSpinner,
} from "react-icons/fa";
import { useRouter } from "next/navigation";

// ── Types ──────────────────────────────────────────────────────────────────────

interface ProductImage {
  id: string;
  imageUrl: string;
  caption: string;
  orderIndex: number;
  isCover: boolean;
}

interface ProductColor {
  id: string;
  colorName: string;
  colorHex: string;
}

interface ProductSize {
  id: string;
  sizeName: string;
  productType: string;
}

interface ProductFeature {
  id: string;
  featureName: string;
  featureValue: string;
}

interface Product {
  id: string;
  storeId: string;
  productName: string;
  price: string;
  description: string;
  isDigital: boolean;
  SKU: string | null;
  stockQuantity: number;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
  store: { storeName: string; location: string; contactInfo: string };
  category: { name: string } | null;
  brand: { brandName: string } | null;
  images: ProductImage[];
  productColorMapping: { color: ProductColor; unitsAvailable: number }[];
  productSizeMapping: { size: ProductSize; unitsAvailable: number }[];
  productFeatureMapping: ProductFeature[];
  _count: { orderItems: number; cartItems: number; wishlist: number };
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function stockStatus(qty: number, threshold: number) {
  if (qty === 0) return { label: "Out of stock", color: "bg-red-500" };
  if (qty <= threshold) return { label: "Low stock", color: "bg-yellow-500" };
  return { label: "In stock", color: "bg-primaryGreen" };
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} minute${mins !== 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs !== 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days !== 1 ? "s" : ""} ago`;
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function ProductDetailsPage({
  params,
}: {
  params: { productId: string };
}) {
  const router = useRouter();
  const { productId } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${productId}`);
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (!json.success) throw new Error("Product not found");
        setProduct(json.data);
      } catch (err: any) {
        setError(err.message ?? "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [productId]);

  // ── Loading ──
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <FaSpinner className="animate-spin text-primaryGreen h-8 w-8" />
      </div>
    );
  }

  // ── Error ──
  if (error || !product) {
    return (
      <div className="p-6 text-center text-red-500">
        {error ?? "Product not found."}
      </div>
    );
  }

  // ── Derived values ──
  const coverImage =
    product.images.find((img) => img.isCover) ?? product.images[0];
  const { label: statusLabel, color: statusColor } = stockStatus(
    product.stockQuantity,
    product.lowStockThreshold,
  );
  const colors = product.productColorMapping.map((m) => m.color);
  const sizes = product.productSizeMapping.map((m) => m.size);
  const price = parseFloat(product.price);

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6">
      {/* ── Product Overview ── */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-row justify-between items-center mb-4">
          <div>
            <h1 className="font-bold">{product.productName}</h1>
            <p className="text-xs text-gray-500">SKU: {product.SKU ?? "N/A"}</p>
          </div>
          <span
            className={`px-2 py-0.5 ${statusColor} text-white text-xs font-medium rounded-full`}
          >
            {statusLabel}
          </span>
        </div>

        {/* Cover image */}
        <div className="flex justify-center mb-4">
          {coverImage ? (
            <Image
              src={coverImage.imageUrl}
              alt={product.productName}
              width={120}
              height={120}
              className="object-contain py-4 rounded-md"
            />
          ) : (
            <div className="w-[120px] h-[120px] flex items-center justify-center bg-gray-100 rounded-md text-gray-400 text-xs">
              No image
            </div>
          )}
        </div>

        {/* Additional images */}
        {product.images.length > 1 && (
          <div className="flex gap-2 justify-center mb-4">
            {product.images
              .filter((img) => !img.isCover)
              .map((img) => (
                <Image
                  key={img.id}
                  src={img.imageUrl}
                  alt={img.caption || product.productName}
                  width={48}
                  height={48}
                  className="object-cover rounded border border-gray-200"
                />
              ))}
          </div>
        )}

        <div className="flex flex-row justify-between">
          <div className="text-center">
            <p className="text-3xl font-bold text-primaryGreen">
              {product.stockQuantity}
            </p>
            <p className="text-xs text-darkGray">In stock</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold">KES {price}</p>
            <p className="text-xs text-gray-500">Price per unit</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-linkBlue">
              {product._count.orderItems}
            </p>
            <p className="text-xs text-darkGray">Orders</p>
          </div>
        </div>
      </div>

      {/* ── Product Information ── */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaBox className="text-gray-600 h-4 w-4" /> Product Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Product name:</span>
            <span>{product.productName}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Category:</span>
            <span>{product.category?.name ?? "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Brand:</span>
            <span>{product.brand?.brandName ?? "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Price:</span>
            <span>KES {price}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Units available:</span>
            <span>{product.stockQuantity}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Digital:</span>
            <span>{product.isDigital ? "Yes" : "No"}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">SKU:</span>
            <span>{product.SKU ?? "N/A"}</span>
          </div>
          {product.description && (
            <div className="flex justify-between col-span-full">
              <span className="font-medium">Description:</span>
              <span className="text-right max-w-[60%]">
                {product.description}
              </span>
            </div>
          )}

          {/* Colors */}
          {colors.length > 0 && (
            <div className="flex justify-between items-center">
              <span className="font-medium">Color(s):</span>
              <div className="flex gap-1 items-center flex-wrap justify-end">
                {colors.map((c) => (
                  <span key={c.id} className="flex items-center gap-1">
                    <span
                      className="inline-block w-3 h-3 rounded-full border border-gray-300"
                      style={{ backgroundColor: c.colorHex }}
                    />
                    <span>{c.colorName}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {sizes.length > 0 && (
            <div className="flex justify-between items-center">
              <span className="font-medium">Size(s):</span>
              <span>{sizes.map((s) => s.sizeName).join(", ")}</span>
            </div>
          )}

          {/* Features */}
          {product.productFeatureMapping.map((f) => (
            <div key={f.id} className="flex justify-between">
              <span className="font-medium">{f.featureName}:</span>
              <span>{f.featureValue}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Inventory Management ── */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaBox className="text-gray-600 h-4 w-4" /> Inventory Management
        </h2>
        <div className="grid gap-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Current stock:</span>
            <span>{product.stockQuantity} units</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Low stock alert:</span>
            <span>{product.lowStockThreshold} units</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Last updated:</span>
            <span>{timeAgo(product.updatedAt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Status:</span>
            <span
              className={`px-2 py-0.5 ${statusColor} text-white text-xs rounded-full`}
            >
              {statusLabel}
            </span>
          </div>
          <Separator className="my-4" />
          <button className="w-full px-3 py-1.5 border border-primaryGreen text-primaryGreen text-sm rounded-md hover:bg-primaryGreen hover:text-white transition-colors">
            Update stock level
          </button>
        </div>
      </div>

      {/* ── Pricing & Performance ── */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaChartLine className="text-gray-600 h-4 w-4" /> Pricing &
          Performance
        </h2>
        <div className="grid gap-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Current price:</span>
            <span>KES {price}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Total orders:</span>
            <span>{product._count.orderItems}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">In wishlists:</span>
            <span>{product._count.wishlist}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">In carts:</span>
            <span>{product._count.cartItems}</span>
          </div>
          <Separator className="my-4" />
          <button className="w-full px-3 py-1.5 border border-primaryGreen text-primaryGreen text-sm rounded-md hover:bg-primaryGreen hover:text-white transition-colors">
            Update pricing
          </button>
        </div>
      </div>

      {/* ── Recent Activity ── */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaHistory className="text-gray-600 h-4 w-4" /> Recent activity
        </h2>
        <div className="grid gap-3">
          {/* Product created */}
          <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-md">
            <FaCheckCircle className="text-primaryGreen h-4 w-4 shrink-0" />
            <div className="flex-1 text-xs">
              <p>Product created</p>
            </div>
            <span className="text-xs text-gray-500 shrink-0">
              {timeAgo(product.createdAt)}
            </span>
          </div>

          {/* Last updated */}
          {product.updatedAt !== product.createdAt && (
            <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-md">
              <FaArrowUp className="text-blue-500 h-4 w-4 shrink-0" />
              <div className="flex-1 text-xs">
                <p>Product details updated</p>
              </div>
              <span className="text-xs text-gray-500 shrink-0">
                {timeAgo(product.updatedAt)}
              </span>
            </div>
          )}

          {/* Low stock warning */}
          {product.stockQuantity <= product.lowStockThreshold &&
            product.stockQuantity > 0 && (
              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-md">
                <FaExclamationTriangle className="text-yellow-500 h-4 w-4 shrink-0" />
                <div className="flex-1 text-xs">
                  <p>Low stock alert triggered</p>
                </div>
              </div>
            )}

          {/* Out of stock warning */}
          {product.stockQuantity === 0 && (
            <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-md">
              <FaExclamationTriangle className="text-red-500 h-4 w-4 shrink-0" />
              <div className="flex-1 text-xs">
                <p>Product is out of stock</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Store Info ── */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaUsers className="text-gray-600 h-4 w-4" /> Store information
        </h2>
        <div className="grid gap-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Store name:</span>
            <span>{product.store.storeName}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Location:</span>
            <span>{product.store.location}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Contact:</span>
            <span>{product.store.contactInfo}</span>
          </div>
        </div>
      </div>

      {/* ── Action Buttons ── */}
      <div className="flex flex-col md:flex-row justify-center gap-4 mt-6">
        <button
          className="px-4 py-2 bg-primaryGreen text-white text-sm rounded-md hover:bg-teal-700 flex items-center justify-center gap-2 transition-colors"
          onClick={() => router.push(`/seller/products/edit/${productId}`)}
        >
          <FaRegEdit className="h-4 w-4" /> Edit Product details
        </button>
        <button className="px-4 py-2 border border-primaryGreen text-primaryGreen text-sm rounded-md hover:bg-primaryGreen hover:text-white flex items-center justify-center gap-2 transition-colors">
          <FaEye className="h-4 w-4" /> View orders
        </button>
        <button className="px-4 py-2 border border-red-500 text-red-500 text-sm rounded-md hover:bg-red-500 hover:text-white flex items-center justify-center gap-2 transition-colors">
          <FaArchive className="h-4 w-4" /> Archive
        </button>
      </div>
    </div>
  );
}
