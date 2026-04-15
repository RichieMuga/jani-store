"use client";

import { useState } from "react";

interface ProductImage {
  file: File;
  caption: string;
  preview: string;
}

interface ProductFeature {
  id: string;
  featureName: string;
  featureValue: string;
}

interface CreateProductData {
  storeId: string;
  productName: string;
  price: number;
  categoryId: string;
  description: string | null;
  stockQuantity: number;
  SKU: string | null;
  isDigital: boolean;
  lowStockThreshold: number;
}

export function useProductCreate(storeId: string | undefined) {
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [SKU, setSKU] = useState("");
  const [isDigital, setIsDigital] = useState(false);
  const [lowStockThreshold, setLowStockThreshold] = useState("10");
  const [categoryId, setCategoryId] = useState("");

  const [images, setImages] = useState<ProductImage[]>([]);
  const [coverImageIndex, setCoverImageIndex] = useState(0);

  const [selectedColors, setSelectedColors] = useState<
    { colorId: string; unitsAvailable: number }[]
  >([]);
  const [selectedSizes, setSelectedSizes] = useState<
    { sizeId: string; unitsAvailable: number }[]
  >([]);
  const [features, setFeatures] = useState<ProductFeature[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Image handlers
  const addImages = (files: FileList) => {
    const newImages = Array.from(files).map((file) => ({
      file,
      caption: "",
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
    setCoverImageIndex((prev) => (prev >= index && prev > 0 ? prev - 1 : prev));
  };

  const updateCaption = (index: number, caption: string) => {
    setImages((prev) => {
      const newImages = [...prev];
      newImages[index].caption = caption;
      return newImages;
    });
  };

  // Color handlers
  const addColor = (colorId: string) => {
    if (selectedColors.find((c) => c.colorId === colorId)) return;
    setSelectedColors([...selectedColors, { colorId, unitsAvailable: 0 }]);
  };

  const removeColor = (colorId: string) => {
    setSelectedColors(selectedColors.filter((c) => c.colorId !== colorId));
  };

  const updateColorUnits = (colorId: string, units: number) => {
    setSelectedColors(
      selectedColors.map((c) =>
        c.colorId === colorId ? { ...c, unitsAvailable: units } : c,
      ),
    );
  };

  // Size handlers
  const addSize = (sizeId: string) => {
    if (selectedSizes.find((s) => s.sizeId === sizeId)) return;
    setSelectedSizes([...selectedSizes, { sizeId, unitsAvailable: 0 }]);
  };

  const removeSize = (sizeId: string) => {
    setSelectedSizes(selectedSizes.filter((s) => s.sizeId !== sizeId));
  };

  const updateSizeUnits = (sizeId: string, units: number) => {
    setSelectedSizes(
      selectedSizes.map((s) =>
        s.sizeId === sizeId ? { ...s, unitsAvailable: units } : s,
      ),
    );
  };

  // Feature handlers
  const addFeature = (name: string, value: string) => {
    const trimmedName = name.trim();
    if (!trimmedName || !value.trim()) return false;
    if (features.find((f) => f.featureName === trimmedName)) return false;

    setFeatures([
      ...features,
      {
        id: Math.random().toString(36).substr(2, 9),
        featureName: trimmedName,
        featureValue: value.trim(),
      },
    ]);
    return true;
  };

  const removeFeature = (id: string) => {
    setFeatures(features.filter((f) => f.id !== id));
  };

  // Validation
  const validate = () => {
    const errors: Record<string, string> = {};

    if (!productName.trim()) errors.productName = "Product name is required";
    if (!categoryId) errors.categoryId = "Category is required";

    const priceNum = Number(price);
    if (!price || isNaN(priceNum) || priceNum <= 0) {
      errors.price = "Valid price is required";
    }

    const stockNum = Number(stockQuantity);
    if (isNaN(stockNum) || stockNum < 0) {
      errors.stockQuantity = "Valid stock quantity required";
    }

    if (!storeId) errors.store = "Store required";
    if (images.length === 0) errors.images = "At least one image required";

    return errors;
  };

  // Submit
  const submit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      return { success: false, errors: validationErrors };
    }

    if (!storeId)
      return { success: false, errors: { store: "Store required" } };

    setSubmitting(true);
    setError("");

    try {
      // Step 1: Create product
      const formData = new FormData();
      const productData: CreateProductData = {
        storeId,
        productName: productName.trim(),
        price: Number(price),
        categoryId,
        description: description.trim() || null,
        stockQuantity: Number(stockQuantity),
        SKU: SKU.trim() || null,
        isDigital,
        lowStockThreshold: Number(lowStockThreshold) || 10,
      };

      formData.append("data", JSON.stringify(productData));
      formData.append("coverImageIndex", coverImageIndex.toString());

      images.forEach((img, index) => {
        formData.append(`image_${index}`, img.file);
        if (img.caption) formData.append(`caption_${index}`, img.caption);
      });

      const response = await fetch("/api/products", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to create product");

      const result = await response.json();
      const productId = result.data.id;

      // Step 2: Add colors, sizes, features
      await Promise.all([
        ...selectedColors.map((c) =>
          fetch(`/api/products/${productId}/colors`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              colorId: c.colorId,
              unitsAvailable: c.unitsAvailable,
            }),
          }),
        ),
        ...selectedSizes.map((s) =>
          fetch(`/api/products/${productId}/sizes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sizeId: s.sizeId,
              unitsAvailable: s.unitsAvailable,
            }),
          }),
        ),
        ...features.map((f) =>
          fetch(`/api/products/${productId}/features`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              featureName: f.featureName,
              featureValue: f.featureValue,
            }),
          }),
        ),
      ]);

      return { success: true, productId };
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create product");
      return { success: false, errors: {} };
    } finally {
      setSubmitting(false);
    }
  };

  return {
    // Form state
    productName,
    setProductName,
    description,
    setDescription,
    price,
    setPrice,
    stockQuantity,
    setStockQuantity,
    SKU,
    setSKU,
    isDigital,
    setIsDigital,
    lowStockThreshold,
    setLowStockThreshold,
    categoryId,
    setCategoryId,

    // Images
    images,
    coverImageIndex,
    setCoverImageIndex,
    addImages,
    removeImage,
    updateCaption,

    // Colors
    selectedColors,
    addColor,
    removeColor,
    updateColorUnits,

    // Sizes
    selectedSizes,
    addSize,
    removeSize,
    updateSizeUnits,

    // Features
    features,
    addFeature,
    removeFeature,

    // Submit
    submitting,
    error,
    submit,
  };
}
