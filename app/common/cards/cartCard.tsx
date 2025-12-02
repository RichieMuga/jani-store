"use client"

import type React from "react"

import { useAppDispatch } from "@/lib/frontend/hooks/hook"
import { updateQuantity, removeItem, setLoading, setError } from "@/lib/frontend/features/custom/cartSlice"
import Image from "next/image"
import { useState } from "react"
import { Trash2, Minus, Plus } from "lucide-react"

interface CartCardProps {
  id: string
  name: string
  price: number
  image: string
  quantity: number
  seller: string
  isInStock: boolean
  stockQuantity: number
}

export default function CartCard({
  id,
  name,
  price,
  image,
  quantity,
  seller,
  isInStock,
  stockQuantity,
}: CartCardProps) {
  const dispatch = useAppDispatch()
  const [localQuantity, setLocalQuantity] = useState(quantity)
  const [updating, setUpdating] = useState(false)
  const [stockError, setStockError] = useState<string>("")

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1) return
    if (newQuantity > stockQuantity) {
      setStockError(`Only ${stockQuantity} items available`)
      setLocalQuantity(stockQuantity)
      return
    }

    setStockError("")
    setLocalQuantity(newQuantity)
    setUpdating(true)
    dispatch(setLoading(true))

    try {
      const response = await fetch(`/api/cart/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to update quantity")
      }

      dispatch(updateQuantity({ cartItemId: id, quantity: newQuantity }))
    } catch (error) {
      dispatch(setError((error as Error).message))
      setStockError((error as Error).message)
      setLocalQuantity(quantity)
    } finally {
      setUpdating(false)
      dispatch(setLoading(false))
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value

    if (value === "") {
      setLocalQuantity(0)
      setStockError("")
      return
    }

    const numValue = Number.parseInt(value, 10)

    if (!isNaN(numValue) && numValue > 0) {
      if (numValue > stockQuantity) {
        setStockError(`Only ${stockQuantity} items available`)
      } else {
        setStockError("")
      }
      setLocalQuantity(numValue)
    }
  }

  const handleInputBlur = () => {
    if (localQuantity > stockQuantity) {
      setStockError(`Only ${stockQuantity} items available`)
      setLocalQuantity(stockQuantity)
      handleQuantityChange(stockQuantity)
    } else if (localQuantity > 0 && localQuantity !== quantity) {
      setStockError("")
      handleQuantityChange(localQuantity)
    } else if (localQuantity === 0) {
      setLocalQuantity(quantity)
      setStockError("")
    }
  }

  const handleRemove = async () => {
    setUpdating(true)
    dispatch(setLoading(true))

    try {
      const response = await fetch(`/api/cart/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to remove item")

      dispatch(removeItem(id))
    } catch (error) {
      dispatch(setError((error as Error).message))
    } finally {
      setUpdating(false)
      dispatch(setLoading(false))
    }
  }

  return (
    <div className="flex gap-4 py-4 border border-gray px-2 rounded-sm hover:bg-gray-50 transition-colors">
      {/* Product Image */}
      <div className="flex-shrink-0">
        <Image
          src={image || "/placeholder.svg"}
          alt={name}
          width={120}
          height={120}
          className="w-24 h-24 object-cover rounded-lg"
        />
      </div>

      {/* Product Details */}
      <div className="flex-grow min-w-0">
        <h3 className="font-semibold text-gray-900 truncate text-base">{name}</h3>
        <p className="text-sm text-gray-600 mt-1">Seller: {seller}</p>
        <div className="flex items-center gap-2 mt-2">
          <p className={`text-sm ${isInStock ? "text-green-600" : "text-red-600"}`}>
            {isInStock ? "In Stock" : "Out of Stock"}
          </p>
          {stockQuantity < 10 && <p className="text-sm font-semibold text-red-600">{stockQuantity} remaining</p>}
        </div>

        {/* Quantity and Price */}
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center border border-gray-300 rounded-md">
            <button
              onClick={() => handleQuantityChange(Math.max(1, localQuantity - 1))}
              disabled={updating || !isInStock}
              className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Minus size={16} />
            </button>

            {/* Direct input field for quantity */}
            <input
              type="number"
              value={localQuantity}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              disabled={updating || !isInStock}
              min="1"
              className="w-16 px-2 py-2 text-sm font-medium text-center border-l border-r border-gray-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />

            <button
              onClick={() => handleQuantityChange(localQuantity + 1)}
              disabled={updating || !isInStock}
              className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">KES {(price * localQuantity).toLocaleString()}</p>
            <p className="text-sm text-gray-500">KES {price.toLocaleString()} each</p>
          </div>
        </div>
        {stockError && <p className="text-sm text-red-600 mt-1">{stockError}</p>}
      </div>

      {/* Remove Button */}
      <button
        onClick={handleRemove}
        disabled={updating}
        className="flex-shrink-0 p-2 text-refunded hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Remove item"
      >
        <Trash2 size={20} />
      </button>
    </div>
  )
}

