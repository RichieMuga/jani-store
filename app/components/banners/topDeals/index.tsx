"use client"
import Image from "next/image"
import { HiOutlineHeart } from "react-icons/hi"
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";

import { responsive,loopReviews } from "@/app/utils/carouselDimensions"
import { products } from "@/app/utils/mockProducts"
import { GreenBackgroundTitle } from "@/app/components/titles/greenBackground"
import ProductCard from "@/app/components/cards/productCard"

export default function TopDeals() {
  return (
    <>
    {/* Title of the banner */}
    <GreenBackgroundTitle title="Top deals today" link="/topDeals" />
      <div className="py-4 px-2">
        {/* Carousel */}
        <Carousel responsive={responsive} slidesToSlide={2}>
          {products.map((product) => (
            <ProductCard 
              key={product.id} 
              image={product.image} 
              name={product.text} 
              priceActual={product.actualPrice}
              priceFrom={product.priceFrom}
              rating={product.reviewStars}
            />
          ))}
        </Carousel>
      </div>
      <a href="/topDeals" className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </>
  );
}