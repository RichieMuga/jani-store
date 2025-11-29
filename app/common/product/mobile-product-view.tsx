"use client"

import Image from "next/image"
import { useState } from "react"
import Colors from "@/app/common/product/colors"
import Size from "@/app/common/product/size"
import Cart from "@/app/common/product/cart"
import Details from "@/app/common/product/details"
import Features from "@/app/common/product/features"
import HorizontalLine from "@/app/common/custom/horizontal-line"
import Recommendations from "@/app/common/banners/recommendations"
import Rating from "@/app/common/product/product-rating"
import ReviewDropdown from "@/app/common/dropdowns/review-dropdown"
import ProductHeading from "@/app/common/product/product-heading"
import Price from "@/app/common/product/price"
import { ProductData } from "@/app/types/product"

export default function MobileProductView({ product }: { product: ProductData }) {
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  return (
    <section className="px-6 text-sm md:text-md">
      <ProductHeading />
      
      {/* Image Carousel for Mobile */}
      <div className="relative w-full">
        {/* Main Image */}
        <div className="relative w-full aspect-square bg-muted rounded-lg overflow-hidden">
          <Image
            src={product.images[activeImageIndex]}
            alt={`${product.name} - Image ${activeImageIndex + 1}`}
            fill
            className="object-contain"
            priority={activeImageIndex === 0}
          />
        </div>
        
        {/* Thumbnail Navigation */}
        <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
          {product.images.map((image, index) => (
            <button
              key={index}
              onClick={() => setActiveImageIndex(index)}
              className={`relative w-16 h-16 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                activeImageIndex === index 
                  ? 'border-primaryGreen' 
                  : 'border-gray-200'
              }`}
            >
              <Image
                src={image}
                alt={`Thumbnail ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
        
        {/* Image Counter */}
        <div className="text-center text-sm text-muted-foreground mt-2">
          {activeImageIndex + 1} / {product.images.length}
        </div>
      </div>

      <Price price={product.price} />
      <Colors />
      <HorizontalLine />
      <Size />
      <Cart 
        soldBy={product.store.name}
        shipsFrom={product.store.location} 
      />
      <Details details={product.description} />
      <Features productFeatures={product.features} />
      <Recommendations title="Recommendations" />
      {product.rating && (
        <>
          <Rating ratings={[]} />
          <div className="flex justify-between items-center">
            <ReviewDropdown /> 
            <p className="underline text-primaryGreen text-sm md:text-md">See more reviews</p>
          </div>
          <div className="flex items-center justify-center">
            <button className="mx-auto my-4 border-2 rounded-md px-2 py-4 text-primaryGreen border-primaryGreen hover:bg-primaryGreen hover:text-white text-center">
              See all reviews
            </button>
          </div>
        </>
      )}
    </section>
  )
}
