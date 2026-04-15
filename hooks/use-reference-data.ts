"use client";

import { useState, useEffect } from "react";

interface Category {
  id: string;
  name: string;
  description: string | null;
  slug: string | null;
}

interface Size {
  id: string;
  sizeName: string;
  productType: string | null;
}

interface Color {
  id: string;
  colorName: string;
  colorHex: string | null;
}

export function useReferenceData() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState({
    categories: true,
    sizes: true,
    colors: true,
  });

  useEffect(() => {
    const fetchAll = async () => {
      const [catRes, sizeRes, colorRes] = await Promise.all([
        fetch("/api/categories?page=1&limit=100"),
        fetch("/api/sizes?page=1&limit=100"),
        fetch("/api/colors?page=1&limit=100"),
      ]);

      if (catRes.ok) {
        const data = await catRes.json();
        setCategories(data.data || []);
      }
      if (sizeRes.ok) {
        const data = await sizeRes.json();
        setSizes(data.data || []);
      }
      if (colorRes.ok) {
        const data = await colorRes.json();
        setColors(data.data || []);
      }

      setLoading({ categories: false, sizes: false, colors: false });
    };

    fetchAll();
  }, []);

  return {
    categories,
    sizes,
    colors,
    loading,
    categoryOptions: categories.map((c) => ({ value: c.id, label: c.name })),
    sizeOptions: sizes.map((s) => ({
      value: s.id,
      label: `${s.sizeName}${s.productType ? ` (${s.productType})` : ""}`,
    })),
    colorOptions: colors.map((c) => ({ value: c.id, label: c.colorName })),
    getColorById: (id: string) => colors.find((c) => c.id === id),
    getSizeById: (id: string) => sizes.find((s) => s.id === id),
  };
}
