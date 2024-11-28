import { product } from "@/app/utils/product"
import ProductCardColor from "@/app/components/cards/productColorCard"

export default function Colors() {
  return (
    <section>
      <div>
        <div className="flex justify-between mt-6">
          <h1 className="font-semibold lg:text-md">Colors</h1>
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
