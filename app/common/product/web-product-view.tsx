"use client"

import { useState } from "react"
import Image from "next/image"
import ProductDetails from "@/app/common/product/details"
import Colors from "@/app/common/product/colors"
import HorizontalLine from "@/app/common/custom/horizontal-line"
import Size from "@/app/common/product/size"
import Features from "@/app/common/product/features"
import Cart from "@/app/common/product/cart"
import QuantityDropdown from "@/app/common/dropdowns/quantity-dropdown"
import ZoomableImage from "@/app/common/product/web-zoomable-image"
import ProductHeading from "@/app/common/product/product-heading"
import Price from "@/app/common/product/price"
import { ProductData } from "@/app/types/product"

export default function WebProductView({ product }: { product: ProductData }) {
  const [activeImage, setActiveImage] = useState(product.images[0])

  return (
    <div className="product-grid">
      {/* col housing images in list view */}
      <div className="image-list">
        {product.images.map((image, index) => (
          <Image
            key={index}
            src={image}
            alt={`${product.name} image ${index + 1}`}
            height={70}
            width={70}
            className={`rounded-lg bg-cover cursor-pointer 
              ${activeImage === image
                ? 'border border-primaryGreen opacity-70'
                : 'hover:opacity-70'
              }`}
            onClick={() => setActiveImage(image)}
          />
        ))}
      </div>
      
      {/* col housing the main image */}
      <div>
        <ZoomableImage
          src={activeImage}
          alt={product.name}
          height={400}
          width={400}
        />
      </div>
      
      {/* col housing product details*/}
      <div className="mx-4">
        <ProductHeading />
        <Price price={product.price} />
        <ProductDetails details={product.description} />
        <HorizontalLine />
        <Colors />
        <HorizontalLine />
        <Size />
        <HorizontalLine />
        <Features productFeatures={product.features} />
      </div>
      
      {/* col housing the buy now and cart */}
      <div className="px-2 border border-primaryGreen rounded-sm h-fit">
        <Price price={product.price} />
        <QuantityDropdown />
        <Cart
          soldBy={product.store.name}
          shipsFrom={product.store.location}
        />
      </div>
    </div>
  )
}
