"use client"
import Image, { type StaticImageData } from "next/image"
import type React from "react"

import { Heart } from "lucide-react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useDispatch } from "react-redux"
import { incrementItemCount } from "@/lib/frontend/features/custom/cartSlice"
import { openLoginModal } from "@/lib/frontend/features/modals/loginModalSlice"

type ProductCardProps = {
  name: string
  image: string | StaticImageData
  priceFrom: number
  priceActual: number
  id: string
  category: string
  brand?: string
  rating?: number
  reviewCount?: number
  inStock?: boolean
  key?: never // Explicitly prevent key prop
}

export default function ProductCard({
  name,
  image,
  priceFrom,
  priceActual,
  category,
  id,
  brand,
  rating,
  reviewCount,
  inStock = true,
}: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const discount = Math.round(((priceFrom - priceActual) / priceFrom) * 100)
  const router = useRouter()
  const { toast } = useToast()
  const dispatch = useDispatch()

  // Only show rating if both rating and reviewCount are provided
  const hasRating = rating !== undefined && reviewCount !== undefined && reviewCount > 0

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()

    if (!inStock || isAddingToCart) return

    setIsAddingToCart(true)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      const response = await fetch(`${apiUrl}/api/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: id,
          quantity: 1,
        }),
      })

      const data = await response.json()

      if (response.status === 401) {
        // Dispatch action to open login modal instead of showing toast
        dispatch(openLoginModal())
        return
      }

      if (response.ok) {
        // Increment the cart count in Redux
        dispatch(incrementItemCount(1))

        // Show success toast
        toast({
          title: "Added to cart",
          description: `${name} has been added to your cart.`,
        })

        // Refresh the page to update cart count and other data
        router.refresh()
      } else {
        throw new Error(data.message || "Failed to add item to cart")
      }
    } catch (error) {
      console.error("Error adding to cart:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add item to cart. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsAddingToCart(false)
    }
  }

  return (
    <Link href={`/products/${category}/${id}`}>
      <div className="group flex gap-0 flex-col h-full border border-border rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primaryGreen">
        {/* Image Container */}
        <div className="relative w-full aspect-square bg-muted overflow-hidden">
          <Image
            src={image || "/placeholder.svg"}
            alt={name}
            fill
            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />
          {/* Discount Badge */}
          {discount > 0 && (
            <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-semibold">
              -{discount}%
            </div>
          )}
          {/* Stock Status */}
          {!inStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white font-semibold">Out of Stock</span>
            </div>
          )}
          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.preventDefault()
              setIsWishlisted(!isWishlisted)
            }}
            className="absolute top-3 left-3 p-2 rounded-full bg-white/90 hover:bg-white transition-colors duration-200 shadow-md"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              size={20}
              className={`transition-colors duration-200 ${
                isWishlisted ? "fill-red-500 text-red-500" : "text-gray-400"
              }`}
            />
          </button>
        </div>
        {/* Content Container */}
        <div className="flex flex-col flex-1 p-4 gap-0">
          {/* Brand */}
          {brand && <p className="text-xs text-primary/70 uppercase tracking-wide">{brand}</p>}
          {/* Product Name */}
          <h3 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {name}
          </h3>
          {/* Rating - Only show if there are reviews */}
          {hasRating && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={`text-3xl ${i < Math.floor(rating!) ? "text-yellow-400" : "text-gray-300"}`}>
                    ★
                  </span>
                ))}
              </div>
              <span className="text-sm text-muted-foreground">({reviewCount})</span>
            </div>
          )}
          {/* Spacer */}
          <div className="flex-1" />
          {/* Price Section */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-medium text-foreground">Ksh {priceActual.toLocaleString()}</span>
            {priceFrom > priceActual && (
              <span className="text-sm text-muted-foreground line-through">Ksh {priceFrom.toLocaleString()}</span>
            )}
          </div>
          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={!inStock || isAddingToCart}
            className="w-full mt-2 py-2 px-3 bg-primaryGreen text-primary-foreground rounded-md text-sm font-medium hover:bg-secondaryGreen transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAddingToCart ? "Adding..." : inStock ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>
    </Link>
  )
}

