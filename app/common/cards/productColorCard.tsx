"use client"
import { useState } from "react"

type ProductCardColorProps = {
  image: string
  colorText: string
  available: number
}

export default function ProductCardColor({ image, colorText, available }: ProductCardColorProps) {
  const [isSelected, setIsSelected] = useState(false)
  const isAvailable = available > 0

  return (
    <button
      onClick={() => isAvailable && setIsSelected(!isSelected)}
      disabled={!isAvailable}
      className={`border rounded-md p-4 flex flex-col justify-center mt-6 transition-all ${
        isSelected ? 'border-primaryGreen ring-2 ring-primaryGreen' : 'border-gray-300'
      } ${!isAvailable ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primaryGreen'}`}
    >
      {/* Color swatch circle */}
      <div 
        className="w-16 h-16 rounded-full border-2 border-gray-300 mx-auto"
        style={{ backgroundColor: `#${image}` }}
      />
      
      <div className="border border-primaryGreen my-2"/>
      
      <p className="p-2 text-center font-medium">{colorText}</p>
      
      {/* Availability indicator */}
      {!isAvailable ? (
        <span className="text-xs text-red-600 text-center">Out of stock</span>
      ) : available < 10 && (
        <span className="text-xs text-orange-600 text-center">Only {available} left</span>
      )}
    </button>
  )
}
