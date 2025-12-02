"use client"

import { useEffect, useState } from "react"
import CartCard from "@/app/common/cards/cartCard"
// import Recommendations from "@/app/common/banners/recommendations"
import OrangeBtn from "@/app/common/buttons/orangeBtn"
import { useAppDispatch, useAppSelector } from "@/lib/frontend/hooks/hook"
import { setCart, setLoading, setError, clearCart } from "@/lib/frontend/features/custom/cartSlice"
import { ShoppingCart } from "lucide-react"

export default function Cart() {
  const dispatch = useAppDispatch()
  const { items, itemCount, subtotal, loading, error } = useAppSelector((state) => state.cartCustom)
  const [promoCode, setPromoCode] = useState("")
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    const fetchCart = async () => {
      dispatch(setLoading(true))
      try {
        const response = await fetch("/api/cart")
        if (!response.ok) throw new Error("Failed to fetch cart")
        const data = await response.json()
        dispatch(setCart(data.data))
      } catch (err) {
        dispatch(setError((err as Error).message))
      } finally {
        dispatch(setLoading(false))
      }
    }

    fetchCart()
  }, [dispatch])

  const handleClearCart = async () => {
    if (!confirm("Are you sure you want to clear your cart?")) return

    setClearing(true)
    dispatch(setLoading(true))

    try {
      const response = await fetch("/api/cart", { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to clear cart")
      dispatch(clearCart())
    } catch (err) {
      dispatch(setError((err as Error).message))
    } finally {
      setClearing(false)
      dispatch(setLoading(false))
    }
  }

  if (loading && items.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-4">
          <ShoppingCart size={48} className="text-gray-400" />
          <p className="text-lg text-gray-600">Loading your cart...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-800 font-semibold">Error loading cart</p>
            <p className="text-red-700 text-sm mt-2">{error}</p>
          </div>
        </div>
      </main>
    )
  }

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">Add items to your cart to get started</p>
            <OrangeBtn btnText="Continue Shopping" />
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen border border-gray shadow-md bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-600 mt-2">
            {itemCount} item{itemCount !== 1 ? "s" : ""} in cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items - Left Side */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm">
              {/* Items List */}
              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <CartCard
                    key={item.id}
                    id={item.id}
                    name={item.product.productName}
                    image={item.product.images[0]?.imageUrl || "/diverse-products-still-life.png"}
                    price={Number(item.product.price)}
                    quantity={item.quantity}
                    seller={item.product.store.storeName}
                    isInStock={item.product.stockQuantity > 0}
                    stockQuantity={item.product.stockQuantity}
                  />
                ))}
              </div>

              {/* Continue Shopping */}
              <div className="p-6 border-t border-gray-200">
                <button className="text-blue-600 hover:text-blue-700 font-medium">← Continue Shopping</button>
              </div>
            </div>
          </div>

          {/* Order Summary - Right Side */}
          <div className="lg:col-span-1 border border-gray">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

              {/* Promo Code */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Promo Code</label>
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm">
                    Apply
                  </button>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>KES {Number.parseFloat(subtotal).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span>KES 0</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax</span>
                  <span>KES 0</span>
                </div>
              </div>

              {/* Total */}
              <div className="mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold text-primaryGreen">
                    KES {Number.parseFloat(subtotal).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button className="w-full bg-primaryGreen hover:bg-green-700 text-white font-medium py-3 rounded-lg transition-colors">
                  Proceed to Checkout
                </button>
                <button
                  onClick={handleClearCart}
                  disabled={clearing}
                  className="w-full border border-refunded text-refunded hover:bg-red-50 font-medium py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {clearing ? "Clearing..." : "Clear Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-12 space-y-8">
          {/**
          <Recommendations title="Recommendations" />
          <Recommendations title="Items saved in wishlist" />
          */}
        </div>
      </div>
    </main>
  )
}

