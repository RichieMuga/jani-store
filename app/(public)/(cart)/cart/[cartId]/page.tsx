"use client"
import HorizontalLine from "@/app/components/custom/horizontal-line";
import CartCard from "@/app/components/cards/cartCard";
import { dummyCart } from "@/app/utils/dummycart";
import Recommendations from "@/app/components/banners/recommendations";
import OrangeBtn from "@/app/components/buttons/orangeBtn";


export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  seller: string;
  isInStock: boolean;
}

export default function Cart() {

  return (
    <main className="px-6">
      {/*Total*/}
      <div className="flex gap-1 mt-6">
        <h3>Total: </h3>
        <p className="font-semibold">KES 23,534</p>
      </div>
      <HorizontalLine />
      <div className="flex mt-6">
        <input
          type="text"
          placeholder="Enter promo code here..."
          className="w-11/12 border-2 border-primaryGreen rounded-s-md p-3 text-sm placeholder-black placeholder-opacity-60 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
        />
        <button className="bg-primaryGreen text-white p-3 rounded-e-md" >Apply</button>
      </div>
      <HorizontalLine />
      <div>
        <h4 className="mt-6 font-semibold">2 iems in cart</h4>
        <HorizontalLine />
        {/*Item cards*/}
        {dummyCart.map((item) => (
          <CartCard key={item.id} name={item.name} id={item.id} image={item.image} price={item.price} quantity={item.quantity} seller={item.seller} isInStock={item.isInStock} />
        ))}
      </div>
      <div className="mt-2 mb-4 flex justify-center items-center">
        <OrangeBtn btnText="Proceed to checkout" />
      </div>
      <Recommendations title="Recommendations" />
      <Recommendations title="Items saved in wishlist" />
    </main>
  )
}
