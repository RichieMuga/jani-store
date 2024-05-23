"use client"

import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { responsive } from "@/app/utils/carouselDimensions";

import { GreenBackgroundTitle } from "@/app/components/titles/greenBackground";
import { popularCategories } from "@/app/utils/mockProducts";
import ProductCardNoRating from "@/app/components/cards/productCardNoRating";

export default function Explore() {
  return (
    <section className="mt-16">
      <GreenBackgroundTitle
        title="Explore popular categories"
        link="/explore"
      />
      <Carousel responsive={responsive} slidesToSlide={2}>
        {popularCategories.map((product) => (
          <ProductCardNoRating
            key={product.id}
            name={product.text}
            image={product.image}
          />
        ))}
      </Carousel>
      <a href="/recommendations" className="ml-8 mt-4 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </section>
  );
}
