import Image from "next/image"

type ProductCardProps ={
    name: string;
    image: any;
    key: number;
}

export default function ProductCard({name, image, key}: ProductCardProps) {
    return (
        <div>
             <div
              key={key}
              className="flex flex-col justify-center items-center py-2 px-2 m-2 border border-gray rounded-md shadow-lg hover:shadow-2xl cursor-pointer"
            >
              <Image
                src={image}
                alt=""
                className="h-36 w-36 object-contain"
              />
              <p className="link truncate mx-4 text-xs md:text-sm mt-4">
                {name?.length >= 25
                  ? name.slice(0, 20) + '...'
                  : name}
              </p>
            </div>
        </div>
    )
}
