"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import {
  FiUpload,
  FiX,
  FiLoader,
  FiTrash2,
  FiPlus,
  FiArrowUp,
  FiArrowDown,
  FiCheck,
  FiEdit2,
  FiArrowLeft,
} from "react-icons/fi";
import { FormField } from "@/app/common/forms/form-field";

// ── Types ──────────────────────────────────────────────────────────────────────

interface ProductColor {
  id: string;
  colorName: string;
  colorHex: string;
  unitsAvailable: number;
}

interface ProductSize {
  id: string;
  sizeName: string;
  productType: string;
  unitsAvailable: number;
}

interface ProductFeature {
  id: string;
  featureName: string;
  featureValue: string;
}

interface ProductImage {
  id: string;
  imageUrl: string;
  caption: string;
  orderIndex: number;
  isCover: boolean;
}

interface Product {
  id: string;
  productName: string;
  description: string;
  price: string;
  stockQuantity: number;
  SKU: string | null;
  isDigital: boolean;
  lowStockThreshold: number;
  category: { name: string } | null;
  images: ProductImage[];
  productColorMapping: { color: ProductColor; unitsAvailable: number }[];
  productSizeMapping: { size: ProductSize; unitsAvailable: number }[];
  productFeatureMapping: ProductFeature[];
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function ProductEditPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.productId as string;

  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Product data
  const [product, setProduct] = useState<Product | null>(null);

  // Basic info form state
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [SKU, setSKU] = useState("");
  const [isDigital, setIsDigital] = useState(false);
  const [lowStockThreshold, setLowStockThreshold] = useState("");

  // Related data states
  const [colors, setColors] = useState<
    { color: ProductColor; unitsAvailable: number }[]
  >([]);
  const [sizes, setSizes] = useState<
    { size: ProductSize; unitsAvailable: number }[]
  >([]);
  const [features, setFeatures] = useState<ProductFeature[]>([]);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);

  // Feature editing state
  const [editingFeature, setEditingFeature] = useState<string | null>(null);
  const [featureEditValue, setFeatureEditValue] = useState("");

  // Fetch product data
  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${productId}`);
        if (!res.ok) throw new Error("Failed to fetch product");
        const json = await res.json();

        if (!json.success) throw new Error(json.error || "Product not found");

        const data = json.data as Product;
        setProduct(data);

        // Initialize form states
        setProductName(data.productName);
        setDescription(data.description);
        setPrice(data.price);
        setStockQuantity(data.stockQuantity.toString());
        setSKU(data.SKU || "");
        setIsDigital(data.isDigital);
        setLowStockThreshold(data.lowStockThreshold.toString());

        // Initialize related data
        setColors(data.productColorMapping || []);
        setSizes(data.productSizeMapping || []);
        setFeatures(data.productFeatureMapping || []);
        setImages(data.images || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProduct();
  }, [productId]);

  // ── API Helpers ───────────────────────────────────────────────────────────────

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleError = (err: any, defaultMsg: string) => {
    console.error(err);
    setError(err.message || defaultMsg);
    setTimeout(() => setError(null), 5000);
  };

  // ── Basic Product Update ──────────────────────────────────────────────────────

  const saveBasicInfo = async () => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          description,
          price: parseFloat(price),
          stockQuantity: parseInt(stockQuantity),
          SKU,
          isDigital,
          lowStockThreshold: parseInt(lowStockThreshold),
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      showSuccess("Product updated successfully");
      return true;
    } catch (err) {
      handleError(err, "Failed to update product");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleBasicInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBasicInfo();
  };

  const handleSaveAndDone = async () => {
    const success = await saveBasicInfo();
    if (success) {
      router.push(`/seller/products/view/${productId}`);
    }
  };

  // ── Colors Management ─────────────────────────────────────────────────────────

  const handleUpdateColorUnits = async (colorId: string, units: number) => {
    try {
      const res = await fetch(
        `/api/products/${productId}/colors?colorId=${colorId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ unitsAvailable: units }),
        },
      );

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setColors((prev) =>
        prev.map((c) =>
          c.color.id === colorId ? { ...c, unitsAvailable: units } : c,
        ),
      );
      showSuccess("Color availability updated");
    } catch (err) {
      handleError(err, "Failed to update color");
    }
  };

  const handleRemoveColor = async (colorId: string) => {
    if (!confirm("Remove this color from the product?")) return;

    try {
      const res = await fetch(
        `/api/products/${productId}/colors?colorId=${colorId}`,
        {
          method: "DELETE",
        },
      );

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setColors((prev) => prev.filter((c) => c.color.id !== colorId));
      showSuccess("Color removed");
    } catch (err) {
      handleError(err, "Failed to remove color");
    }
  };

  // ── Sizes Management ──────────────────────────────────────────────────────────

  const handleUpdateSizeUnits = async (sizeId: string, units: number) => {
    try {
      const res = await fetch(
        `/api/products/${productId}/sizes?sizeId=${sizeId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ unitsAvailable: units }),
        },
      );

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setSizes((prev) =>
        prev.map((s) =>
          s.size.id === sizeId ? { ...s, unitsAvailable: units } : s,
        ),
      );
      showSuccess("Size availability updated");
    } catch (err) {
      handleError(err, "Failed to update size");
    }
  };

  const handleRemoveSize = async (sizeId: string) => {
    if (!confirm("Remove this size from the product?")) return;

    try {
      const res = await fetch(
        `/api/products/${productId}/sizes?sizeId=${sizeId}`,
        {
          method: "DELETE",
        },
      );

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setSizes((prev) => prev.filter((s) => s.size.id !== sizeId));
      showSuccess("Size removed");
    } catch (err) {
      handleError(err, "Failed to remove size");
    }
  };

  // ── Features Management ───────────────────────────────────────────────────────

  const handleUpdateFeature = async (featureName: string) => {
    try {
      const res = await fetch(
        `/api/products/${productId}/features?featureName=${encodeURIComponent(featureName)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ featureValue: featureEditValue }),
        },
      );

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setFeatures((prev) =>
        prev.map((f) =>
          f.featureName === featureName
            ? { ...f, featureValue: featureEditValue }
            : f,
        ),
      );
      setEditingFeature(null);
      showSuccess("Feature updated");
    } catch (err) {
      handleError(err, "Failed to update feature");
    }
  };

  const handleRemoveFeature = async (featureName: string) => {
    if (!confirm("Remove this feature?")) return;

    try {
      const res = await fetch(
        `/api/products/${productId}/features?featureName=${encodeURIComponent(featureName)}`,
        { method: "DELETE" },
      );

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setFeatures((prev) => prev.filter((f) => f.featureName !== featureName));
      showSuccess("Feature removed");
    } catch (err) {
      handleError(err, "Failed to remove feature");
    }
  };

  // ── Images Management ─────────────────────────────────────────────────────────

  const handleImageOrderUpdate = async (
    imageOrders: { imageId: string; orderIndex: number }[],
  ) => {
    try {
      const res = await fetch(`/api/products/${productId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageOrders }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      showSuccess("Image order updated");
    } catch (err) {
      handleError(err, "Failed to update image order");
    }
  };

  const moveImage = (index: number, direction: "up" | "down") => {
    if (!images) return;
    const newImages = [...images];
    const newIndex = direction === "up" ? index - 1 : index + 1;

    if (newIndex < 0 || newIndex >= newImages.length) return;

    [newImages[index], newImages[newIndex]] = [
      newImages[newIndex],
      newImages[index],
    ];

    const updatedOrders = newImages.map((img, idx) => ({
      imageId: img.id,
      orderIndex: idx,
    }));

    setImages(newImages);
    handleImageOrderUpdate(updatedOrders);
  };

  const handleSetCover = async (imageId: string) => {
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        isCover: img.id === imageId,
      })),
    );
    showSuccess("Cover image updated");
  };

  const handleNewImagesUpload = async () => {
    if (newImages.length === 0) return;

    setIsSaving(true);
    const formData = new FormData();

    newImages.forEach((file, index) => {
      formData.append(`image_${index}`, file);
      formData.append(`caption_${index}`, "");
    });

    try {
      const res = await fetch(`/api/products/${productId}/images`, {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      if (json.data?.images) {
        setImages(json.data.images);
      }
      setNewImages([]);
      showSuccess("Images uploaded successfully");
    } catch (err) {
      handleError(err, "Failed to upload images");
    } finally {
      setIsSaving(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <FiLoader className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "Product not found"}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-gray-200 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {product.productName}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              SKU: {product.SKU || "N/A"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => router.push(`/seller/products/view/${productId}`)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              View Details
            </button>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${product.stockQuantity === 0
                  ? "bg-red-100 text-red-800"
                  : product.stockQuantity <= product.lowStockThreshold
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
            >
              {product.stockQuantity === 0
                ? "Out of Stock"
                : product.stockQuantity <= product.lowStockThreshold
                  ? "Low Stock"
                  : "In Stock"}
            </span>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <FiX className="text-red-600" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2">
            <FiCheck className="text-emerald-600" />
            <p className="text-emerald-600 text-sm">{successMessage}</p>
          </div>
        )}

        {/* Basic Information */}
        <form
          onSubmit={handleBasicInfoSubmit}
          className="bg-white rounded-lg shadow-md p-6 mb-8"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Basic Information
            </h2>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSaving ? (
                <FiLoader className="animate-spin mr-2" />
              ) : (
                <FiCheck className="mr-2" />
              )}
              Save Changes
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <FormField
                label="Product Name"
                value={productName}
                onChange={setProductName}
                isActive={true}
              />
            </div>

            <FormField
              label="Price"
              value={price}
              onChange={setPrice}
              type="text"
              placeholder="0.00"
              isActive={true}
            />

            <FormField
              label="Stock Quantity"
              value={stockQuantity}
              onChange={setStockQuantity}
              type="text"
              isActive={true}
            />

            <FormField
              label="SKU"
              value={SKU}
              onChange={setSKU}
              isActive={true}
            />

            <FormField
              label="Low Stock Threshold"
              value={lowStockThreshold}
              onChange={setLowStockThreshold}
              type="text"
              isActive={true}
            />

            <div className="md:col-span-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isDigital}
                  onChange={(e) => setIsDigital(e.target.checked)}
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  Digital Product
                </span>
              </label>
            </div>

            <div className="md:col-span-2">
              <FormField
                label="Description"
                value={description}
                onChange={setDescription}
                type="textarea"
                rows={4}
                isActive={true}
              />
            </div>
          </div>
        </form>

        {/* Images Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Product Images
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {images
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((img, index) => (
                <div
                  key={img.id}
                  className={`relative group border-2 rounded-lg overflow-hidden ${img.isCover ? "border-emerald-500" : "border-gray-200"
                    }`}
                >
                  <Image
                    src={img.imageUrl}
                    alt={img.caption || product.productName}
                    width={200}
                    height={200}
                    className="object-cover w-full h-40"
                  />
                  {img.isCover && (
                    <span className="absolute top-2 left-2 bg-emerald-500 text-white text-xs px-2 py-1 rounded">
                      Cover
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => moveImage(index, "up")}
                      disabled={index === 0}
                      className="p-1 bg-white rounded hover:bg-gray-100 disabled:opacity-50"
                    >
                      <FiArrowUp />
                    </button>
                    <button
                      onClick={() => moveImage(index, "down")}
                      disabled={index === images.length - 1}
                      className="p-1 bg-white rounded hover:bg-gray-100 disabled:opacity-50"
                    >
                      <FiArrowDown />
                    </button>
                    <button
                      onClick={() => handleSetCover(img.id)}
                      disabled={img.isCover}
                      className="p-1 bg-white rounded hover:bg-gray-100 disabled:opacity-50"
                      title="Set as cover"
                    >
                      <FiCheck />
                    </button>
                  </div>
                </div>
              ))}
          </div>

          <div className="border-t pt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add New Images
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setNewImages(Array.from(e.target.files || []))}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 mb-4"
            />
            {newImages.length > 0 && (
              <button
                onClick={handleNewImagesUpload}
                disabled={isSaving}
                className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
              >
                {isSaving ? (
                  <FiLoader className="animate-spin mr-2" />
                ) : (
                  <FiUpload className="mr-2" />
                )}
                Upload {newImages.length} Image(s)
              </button>
            )}
          </div>
        </div>

        {/* Colors Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Colors</h2>

          {colors.length === 0 ? (
            <p className="text-gray-500 text-sm mb-4">
              No colors added to this product.
            </p>
          ) : (
            <div className="space-y-4">
              {colors.map(({ color, unitsAvailable }) => (
                <div
                  key={color.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full border border-gray-300"
                      style={{ backgroundColor: color.colorHex }}
                    />
                    <span className="font-medium">{color.colorName}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-600">Units:</label>
                      <input
                        type="number"
                        value={unitsAvailable}
                        onChange={(e) =>
                          handleUpdateColorUnits(
                            color.id,
                            parseInt(e.target.value) || 0,
                          )
                        }
                        className="w-20 px-2 py-1 border rounded text-sm"
                        min="0"
                      />
                    </div>
                    <button
                      onClick={() => handleRemoveColor(color.id)}
                      className="text-red-600 hover:text-red-800 p-1"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sizes Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Sizes</h2>

          {sizes.length === 0 ? (
            <p className="text-gray-500 text-sm mb-4">
              No sizes added to this product.
            </p>
          ) : (
            <div className="space-y-4">
              {sizes.map(({ size, unitsAvailable }) => (
                <div
                  key={size.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <span className="font-medium">{size.sizeName}</span>
                    <span className="text-xs text-gray-500 block">
                      {size.productType}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-600">Units:</label>
                      <input
                        type="number"
                        value={unitsAvailable}
                        onChange={(e) =>
                          handleUpdateSizeUnits(
                            size.id,
                            parseInt(e.target.value) || 0,
                          )
                        }
                        className="w-20 px-2 py-1 border rounded text-sm"
                        min="0"
                      />
                    </div>
                    <button
                      onClick={() => handleRemoveSize(size.id)}
                      className="text-red-600 hover:text-red-800 p-1"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Features</h2>

          {features.length === 0 ? (
            <p className="text-gray-500 text-sm mb-4">
              No features added to this product.
            </p>
          ) : (
            <div className="space-y-4">
              {features.map((feature) => (
                <div
                  key={feature.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  {editingFeature === feature.featureName ? (
                    <div className="flex-1 flex items-center gap-2">
                      <span className="font-medium min-w-[120px]">
                        {feature.featureName}:
                      </span>
                      <input
                        type="text"
                        value={featureEditValue}
                        onChange={(e) => setFeatureEditValue(e.target.value)}
                        className="flex-1 px-2 py-1 border rounded text-sm"
                        autoFocus
                      />
                      <button
                        onClick={() => handleUpdateFeature(feature.featureName)}
                        className="text-emerald-600 hover:text-emerald-800"
                      >
                        <FiCheck />
                      </button>
                      <button
                        onClick={() => setEditingFeature(null)}
                        className="text-gray-600 hover:text-gray-800"
                      >
                        <FiX />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <span className="font-medium">
                          {feature.featureName}:
                        </span>
                        <span className="ml-2 text-gray-600">
                          {feature.featureValue}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingFeature(feature.featureName);
                            setFeatureEditValue(feature.featureValue);
                          }}
                          className="text-blue-600 hover:text-blue-800 p-1"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() =>
                            handleRemoveFeature(feature.featureName)
                          }
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between pt-8 border-t border-gray-200">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <FiArrowLeft className="mr-2" />
            Back
          </button>

          <button
            type="button"
            onClick={handleSaveAndDone}
            disabled={isSaving}
            className="inline-flex items-center px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
          >
            {isSaving ? (
              <FiLoader className="animate-spin mr-2" />
            ) : (
              <FiCheck className="mr-2" />
            )}
            Save & Done
          </button>
        </div>
      </main>
    </div>
  );
}
