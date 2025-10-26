import Image from "next/image";
import { HiOutlineHeart } from "react-icons/hi";

type ProductCardProps = {
  name: string;
  image: any;
  priceFrom: number;
  priceActual: number;
  id: string;
  category: string;
};

export default function ProductCard({
  name,
  image,
  priceFrom,
  priceActual,
  category,
  id,
}: ProductCardProps) {
  return (
    <div className="flex flex-col justify-center items-center py-4 px-4 mx-1 border border-gray rounded-md shadow-lg hover:shadow-2xl cursor-pointer">
      <a href={`products/${category}/${id}`} className="flex flex-col">
        <div className="flex flex-col items-center">
          <Image src={image} alt="" className="h-36 w-36 object-contain" />
          <p className="link truncate mx-4 my-1 text-center text-xs md:text-sm px-2">
            {name?.length >= 25 ? name.slice(0, 22) + "..." : name}
          </p>
        </div>
        <div className="flex justify-around items-center w-full px-1">
          <div>
            <p className="text-black opacity-50 line-through text-xs md:text-sm">
              Ksh {priceFrom}
            </p>
            <p className="text-gray-900 font-semibold text-xs md:text-sm">Ksh {priceActual}</p>
          </div>
          <HiOutlineHeart
            className="text-gray-500 hover:text-red-500"
            size={22}
          />
        </div>
      </a>
    </div>
  );
}
