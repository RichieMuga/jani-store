"use client"

import { product } from "@/app/utils/product"
import Colors from "@/app/components/product/colors"
import Capacity from "@/app/components/product/capacity"
import Size from "@/app/components/product/size"
import Cart from "@/app/components/product/cart"
import Details from "@/app/components/product/details"
import Features from "@/app/components/product/features"
import InTheBox from "@/app/components/product/inthebox"
import HorizontalLine from "@/app/components/custom/horizontal-line"
import Recommendations from "@/app/components/banners/recommendations"
import Rating from "@/app/components/product/product-rating"
import ReviewDropdown from "@/app/components/dropdowns/review-dropdown"
import ReviewCard from "@/app/components/cards/productReviewCard"
import ProductHeading from "@/app/components/product/product-heading"
import Price from "@/app/components/product/price"
import ImageCarousel from "@/app/components/carousels/imageCarousel"


export default function WebViewProductPage() {
  return (
    <section className="px-6 text-sm md:text-md">
      <ProductHeading />
      <ImageCarousel images={product.images} />
      <Price price={product.price}/>
      <Colors />
      <HorizontalLine />
      <Capacity />
      <HorizontalLine />
      <Size />
      <Cart soldBy={product.soldBy} arrival={product.shippingDate} shipsFrom={product.shipsFrom} />
      <Details details={product.productDescription} />
      <Features productFeatures={product.productFeatures} />
      <InTheBox items={product.whatsInBox} />
      <Recommendations title="Recommendations" />
      <Rating ratings={product.ratings} />
      <div className="flex justify-between items-center">
        <ReviewDropdown /> <p className="underline text-primaryGreen text-sm md:text-md">See more reviews</p>
      </div>
      {product.reviews.map((review) => (
        <ReviewCard key={review.id} name={review.author} review={review.reviewBody} rating={review.rating} />
      ))}
      <div className="flex items-center justify-center">
        <button className="mx-auto my-4 border-2 rounded-md px-2 py-4 text-primaryGreen border-primaryGreen hover:bg-primaryGreen hover:text-white text-center">See all reviews</button>
      </div>
    </section>
  )
}
