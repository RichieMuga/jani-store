"use client"

import { useProduct } from "@/app/contexts/product-context"
import { useState } from "react"
import { Check } from "lucide-react"

export default function Colors() {
  const product = useProduct()
  const [selectedColorId, setSelectedColorId] = useState<string | null>(null)

  // Don't render if no colors available
  if (!product.colors || product.colors.length === 0) {
    return null
  }

  return (
    <section className="mt-8 space-y-3">
      <h3 className="text-sm font-semibold" style={{ color: "#00575D" }}>
        Colors
      </h3>
      <div className="flex flex-wrap gap-4 sm:gap-6">
        {product.colors.map((color) => {
          const isSelected = selectedColorId === color.id
          const isOutOfStock = color.available === 0

          return (
            <button
              key={color.id}
              onClick={() => !isOutOfStock && setSelectedColorId(color.id)}
              disabled={isOutOfStock}
              className={`
                relative flex flex-col items-center gap-2 group transition-all duration-200
                ${isOutOfStock ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
              `}
            >
              <div
                className={`
                relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 transition-all duration-200
                shadow-sm group-hover:shadow-md active:scale-95
                ${
                  isSelected
                    ? "ring-2 ring-offset-2 ring-[#00575D]"
                    : isOutOfStock
                      ? "border-gray-300"
                      : "border-gray-300 group-hover:border-opacity-60"
                }
              `}
                style={{
                  backgroundColor: color.hex,
                  borderColor: isSelected ? "#00575D" : "#E9E9E9",
                }}
              >
                {isSelected && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Check className="w-5 h-5 text-white drop-shadow-lg" />
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center gap-1 text-center">
                <span className="text-xs sm:text-sm font-medium text-gray-800 max-w-[70px] truncate">{color.name}</span>
                {isOutOfStock && <span className="text-xs text-red-600 font-medium">Out of stock</span>}
                {color.available > 0 && color.available < 10 && (
                  <span className="text-xs text-gray-600">{color.available} left</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

