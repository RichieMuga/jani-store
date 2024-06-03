import { product } from "@/app/utils/product"
import ImageCarousel from "@/app/components/carousels/imageCarousel"
import ProductCardColor from "@/app/components/cards/productColorCard"

export default function ProductPage() {
  return (
    <section className="px-6">
      <div className="py-4">
        <h1 className="font-semibold">{product.name}</h1>
      </div>
      <div>
        <ImageCarousel images={product.images} />
      </div>
      <div>
        <div className="flex justify-between mt-6">
          <h1 className="font-semibold">More colors</h1>
          <button>Dropdown btn add</button>
        </div>
        <div className="flex gap-2 overflow-x-auto" >
          {Object.entries(product.colors).map(([color, { image }]) => (
            <ProductCardColor key={color} image={image} colorText={color} />
          ))}
        </div>
      </div>
    </section>
  )
}
