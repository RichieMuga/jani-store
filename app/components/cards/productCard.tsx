import Image from "next/image"
import { HiOutlineHeart } from "react-icons/hi"
import { loopReviews } from "@/app/utils/carouselDimensions"

type ProductCardProps ={
    name: string;
    rating: number;
    image: any;
    key: number;
    priceFrom: number;
    priceActual: number;
}

export default function ProductCard({name, rating, image, key, priceFrom, priceActual}: ProductCardProps) {
    return (
        <div>
             <div
              key={key}
              className="flex flex-col justify-center items-center py-4 px-6 m-2 border border-gray rounded-md shadow-lg hover:shadow-2xl cursor-pointer"
            >
              <Image
                src={image}
                alt=""
                className="h-36 w-36 object-contain"
              />
              <p className="link truncate mx-4">
                {name?.length >= 25
                  ? name.slice(0, 20) + '...'
                  : name}
              </p>
              <div>
                {/* Step 2: display the actual stars while mapping from api */}
                <section>{loopReviews(rating)}</section>
              </div>
              
              <div className="flex justify-between items-center w-full">
                <div>
                    <p className="text-black opacity-50 line-through">Ksh {priceFrom}</p>
                    <p className="text-gray-900 font-semibold">Ksh {priceActual}</p>
                </div>
                <HiOutlineHeart className="text-gray-500 hover:text-red-500" size={22} />
              </div>
            </div>
        </div>
    )
}