import { product } from "@/app/utils/product"
import HorizontalLine from "@/app/components/ui/horizontal-line"

export default function Capacity() {
  return (
    <section className="mt-4">
      <h3 className="font-semibold">Size</h3>
      {product.size.dimensions ? (
        // For laptops or items with dimensions
        <div className="my-4">
          <p>Dimensions: {`${product.size.dimensions.length} x ${product.size.dimensions.width} x ${product.size.dimensions.height}`}</p>
          <p>Weight: {product.size.weight}</p>
        </div>
      ) : (
        // For clothing or items with standard sizes
        <div className="flex gap-2 overflow-x-auto">
          {Object.entries(product.size).map(([sizeType, sizes]) => (
            <div key={sizeType}>
              <h4 className="font-medium">{sizeType.charAt(0).toUpperCase() + sizeType.slice(1)}:</h4>
              <div className="flex gap-1 mt-1">
                {sizes.map((size) => (
                  <button key={size} className="px-2 py-1 border rounded hover:bg-gray-100">
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-4"/>
      <HorizontalLine/>
      {product.display &&
        <div>
          <h3 className="font-semibold">Display</h3>
          <p>{product.display}</p>
        </div>
      }
    </section>
  )
}
