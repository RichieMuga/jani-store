"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import CartCard from "@/app/common/cards/cartCard"
import OrangeBtn from "@/app/common/buttons/orangeBtn"
import { useAppDispatch, useAppSelector } from "@/lib/frontend/hooks/hook"
import { setCart, setLoading, setError, clearCart } from "@/lib/frontend/features/custom/cartSlice"
import { ShoppingCart } from "lucide-react"

export default function Cart() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const params = useParams()
  const cartId = params.cartId as string
  
  const { items, itemCount, subtotal, loading, error } = useAppSelector((state) => state.cartCustom)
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

  const handleProceedToCheckout = () => {
    if (cartId) {
      router.push(`/checkout/${cartId}`)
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

        {/* Cart Items - Full Width */}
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

          {/* Cart Actions */}
          <div className="p-6 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <button className="text-blue-600 hover:text-blue-700 font-medium">
              ← Continue Shopping
            </button>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleClearCart}
                disabled={clearing}
                className="px-6 py-2 border border-red-500 text-red-500 hover:bg-red-50 font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {clearing ? "Clearing..." : "Clear Cart"}
              </button>
              
              <button
                onClick={handleProceedToCheckout}
                className="px-8 py-2 bg-primaryGreen hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>

          {/* Subtotal Display */}
          <div className="px-6 pb-6">
            <div className="flex justify-end items-center">
              <span className="text-lg font-medium text-gray-700 mr-4">Subtotal:</span>
              <span className="text-2xl font-bold text-primaryGreen">
                KES {Number.parseFloat(subtotal).toLocaleString()}
              </span>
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
