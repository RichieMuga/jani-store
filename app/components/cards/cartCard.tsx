import Image from "next/image"
import { MdDeleteOutline } from "react-icons/md";
import CartQuantityCounter from "@/app/components/buttons/cartInrementAndDecrement";

export interface CartItemProps {
  id: string;
  name: string;
  price: number;
  image: string;
  isInStock: boolean;
  quantity: number;
  seller: string;
}

export default function CartCard({ id, name, price, image, quantity, isInStock, seller }: CartItemProps) {
  return (
    <div key={id} className="border-1 border-primaryGreen shadow-md flex gap-8 my-6 p-4">
      {/* Picture and Remove btn */}
      <div className="flex flex-col justify-between">
        <Image src={image} alt={name} height={120} width={120} />
        <button className="flex gap-2"><MdDeleteOutline size={22} color={'#FFC531'} />REMOVE</button>
      </div>
      {/* Name, seller, price, stock and increment btn */}
      <div className="flex flex-col justify-between">
        <h5 className="font-sm">{name}</h5>
        <p className="text-xs">Seller: <span>{seller}</span></p>
        <p className="font-semibold">Kes {price}</p>
        <div>{isInStock ? <p className="text-primaryGreen text-xs font-semibold">InStock</p> : <p className="">Out of stock</p>}</div>
        <CartQuantityCounter />
        {/* Add increment/decrement buttons here if needed */}
      </div>
    </div>
  )
}
