"use client"
import Image from "next/image"
import { HiOutlineHeart } from "react-icons/hi"
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";

import { responsive,loopReviews } from "@/app/utils/carouselDimensions"
import { products } from "@/app/utils/mockProducts"
import { GreenBackgroundTitle } from "@/app/components/titles/greenBackground"

export default function TopDeals() {
  return (
    <>
    {/* Title of the banner */}
    <GreenBackgroundTitle title="Top deals today" link="/topDeals" />
      <div className="py-4 px-2">
        {/* Carousel */}
        <Carousel responsive={responsive} slidesToSlide={2}>
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col justify-center items-center py-4 px-6 m-2 border border-gray rounded-md shadow-lg hover:shadow-2xl cursor-pointer"
            >
              <Image
                src={product.image}
                alt=""
                className="h-36 w-36 object-contain"
              />
              <p className="link truncate mx-4">
                {product.text.length >= 25
                  ? product.text.slice(0, 20) + '...'
                  : product.text}
              </p>
              <div>
                {/* Step 2: display the actual stars while mapping from api */}
                <section>{loopReviews(product.reviewStars)}</section>
              </div>
              
              <div className="flex justify-between items-center w-full">
                <div>
                    <p className="text-black opacity-50 line-through">Ksh {product.priceFrom}</p>
                    <p className="text-gray-900 font-semibold">Ksh {product.actualPrice}</p>
                </div>
                <HiOutlineHeart className="text-gray-500 hover:text-red-500" size={22} />
              </div>
            </div>
          ))}
        </Carousel>
      </div>
      <a href="/topDeals" className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </>
  );
}