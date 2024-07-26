import { product } from "@/app/utils/product"
import Colors from "@/app/components/product/colors"
import Capacity from "@/app/components/product/capacity"
import Size from "@/app/components/product/size"
import Cart from "@/app/components/product/cart"
import Details from "@/app/components/product/details"
import Features from "@/app/components/product/features"
import InTheBox from "@/app/components/product/inthebox"

export default function ProductPage() {
  return (
    <section className="px-6">
      <Colors/>
      <Capacity/>
      <Size/>
      <Cart soldBy={product.soldBy} arrival={product.shippingDate} shipsFrom={product.shipsFrom}/>
      <Details details={product.productDescription}/>
      <Features productFeatures={product.productFeatures}/>
      <InTheBox items={product.whatsInBox} />
    </section>
  )
}
