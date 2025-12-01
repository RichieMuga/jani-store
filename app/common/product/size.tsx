"use client"

import { useProduct } from "@/app/contexts/product-context"
import { useState } from "react"
import { Check } from "lucide-react"

export default function Size() {
  const product = useProduct()
  const [selectedSize, setSelectedSize] = useState<string | null>(null)

  // Don't render if no sizes available
  if (!product.sizes || product.sizes.length === 0) {
    return null
  }

  return (
    <section className="mt-6 space-y-3">
      <h3 className="text-sm font-semibold" style={{ color: "#00575D" }}>
        Size
      </h3>
      <div className="flex flex-wrap gap-2">
        {product.sizes.map((size: { id: string; name: string; available: number }) => {
          const isSelected = selectedSize === size.id
          const isOutOfStock = size.available === 0

          return (
            <button
              key={size.id}
              onClick={() => !isOutOfStock && setSelectedSize(size.id)}
              disabled={isOutOfStock}
              className={`
                relative px-4 py-2.5 rounded-lg border-2 font-medium transition-all duration-200 
                whitespace-nowrap group flex items-center gap-2
                ${
                  isOutOfStock
                    ? "border-gray-300 bg-gray-100 text-gray-500 cursor-not-allowed"
                    : isSelected
                      ? "border-2 text-white shadow-lg hover:shadow-xl active:scale-95"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 active:scale-95"
                }
              `}
              style={isSelected ? { backgroundColor: "#00575D", borderColor: "#00575D" } : {}}
            >
              {isSelected && <Check className="w-4 h-4" />}
              <span>{size.name}</span>

              {size.available > 0 && size.available < 10 && (
                <span
                  className={`text-xs font-medium ml-1 px-1.5 py-0.5 rounded ${
                    isSelected ? "bg-white/30 text-white" : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {size.available} left
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

