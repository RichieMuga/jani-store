import { product } from "@/app/utils/product"
import Colors from "@/app/components/product/colors"
import Capacity from "@/app/components/product/capacity"
import Size from "@/app/components/product/size"
import Cart from "@/app/components/product/cart"
import Details from "@/app/components/product/details"
import Features from "@/app/components/product/features"
import InTheBox from "@/app/components/product/inthebox"
import HorizontalLine from "@/app/components/ui/horizontal-line"
import Recommendations from "@/app/components/banners/recommendations"
import Rating from "@/app/components/product/product-rating"
import ReviewDropdown from "@/app/components/dropdowns/review-dropdown"
import ReviewCard from "@/app/components/cards/productReviewCard"

export default function ProductPage() {
  return (
    <section className="px-6">
      <Colors/>
      <HorizontalLine/>
      <Capacity/>
      <HorizontalLine/>
      <Size/>
      <Cart soldBy={product.soldBy} arrival={product.shippingDate} shipsFrom={product.shipsFrom}/>
      <Details details={product.productDescription}/>
      <Features productFeatures={product.productFeatures}/>
      <InTheBox items={product.whatsInBox} />
      <Recommendations/>
      <Rating ratings={product.ratings}/>
      <ReviewDropdown  />
      {product.reviews.map((review)=>(
        <ReviewCard key={review.id} name={review.author} review={review.reviewBody} rating={review.rating} />
      ))}
    </section>
  )
}
