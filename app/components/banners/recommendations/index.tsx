"use client"
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";

import { responsive } from "@/app/utils/carouselDimensions"
import { products } from "@/app/utils/mockProducts"
import { GreenBackgroundTitle } from "@/app/components/titles/greenBackground"
import ProductCard from "@/app/components/cards/productCard"

interface ProductListProps{
  title:string;
}

export default function Recommendations({title}:ProductListProps) {
  return (
    <section className="mt-4">
      {/* Title of the banner */}
      <GreenBackgroundTitle title={title} link="/recommendations" />
      <div className="py-4 px-2">
        {/* Carousel */}
        <Carousel responsive={responsive} slidesToSlide={2}>
          {products.map((product, index) => {
            return (
              <ProductCard
                key={index}
                image={product.image}
                name={product.text}
                priceActual={product.actualPrice}
                priceFrom={product.priceFrom}
                rating={product.reviewStars}
                link={product.id}
              />
            )
          })}
        </Carousel>
      </div>
      <a href="/recommendations" className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </section>
  );
}
