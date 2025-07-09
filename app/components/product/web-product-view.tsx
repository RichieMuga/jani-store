"use client"

import Image from "next/image";
import { useState } from "react";

import { product } from "@/app/utils/product";
import ProductHeading from "@/app/components/product/product-heading";
import Price from "@/app/components/product/price";
import ProductDetails from "@/app/components/product/details";
import Colors from "@/app/components/product/colors";
import HorizontalLine from "@/app/components/custom/horizontal-line";
import Size from "@/app/components/product/size";
import Features from "@/app/components/product/features";
import InTheBox from "@/app/components/product/inthebox";
import Cart from "@/app/components/product/cart";
import QuantityDropdown from "@/app/components/dropdowns/quantity-dropdown";
import ZoomableImage from "@/app/components/product/web-zoomable-image";

export default function WebProductView (){
  const [activeImage, setActiveImage,] = useState(product.images[0])
  return (
    <div className="product-grid">
      {/* col housing images in list view */}
      <div className="image-list">
        {product.images.map((image, index) => (
          <Image
            key={index}
            src={image}
            alt={`Product image ${index + 1}`}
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
        {/* Add effect on zoom here */}
        <ZoomableImage
          src={activeImage}
          alt="Main Image"
          height={400}
          width={400}
        />
      </div>
      {/* col housing product details*/}
      <div className="mx-4">
        <ProductHeading />
        <Price price={product.price} />
        <ProductDetails details={product.productDescription} />
        <HorizontalLine />
        <Colors />
        <HorizontalLine />
        <Size />
        <HorizontalLine />
        <Features productFeatures={product.productFeatures} />
        <HorizontalLine />
        <InTheBox items={product.whatsInBox} />
      </div>
      {/* col housing the buy now and cart */}
      <div className="px-2 border border-primaryGreen rounded-sm h-fit">
        <Price price={product.price} />
        <QuantityDropdown />
        <Cart
          soldBy={product.soldBy}
          arrival={product.shippingDate}
          shipsFrom={product.shipsFrom}
        />
      </div>
    </div>
  );
}
