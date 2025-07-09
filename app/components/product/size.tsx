import { product } from "@/app/utils/product"
import HorizontalLine from "@/app/components/custom/horizontal-line"

export default function Capacity() {
  return (
    <section className="mt-4">
      <h3 className="font-semibold">Size</h3>
      {product.size && typeof product.size === 'object' && 'dimensions' in product.size ? (
        // For laptops or items with dimensions
        <div className="my-4">
          <p>Dimensions: {`${product.size.dimensions.length} inches x ${product.size.dimensions.width} inches x ${product.size.dimensions.height} inches`}</p>
          <p>Weight: {product.size.weight}</p>
        </div>
      ) : typeof product.size === 'object' ? (
        // For clothing or items with standard sizes
        <div className="flex gap-2 overflow-x-auto">
          {Object.entries(product.size).map(([sizeType, sizes]) => (
            <div key={sizeType}>
              <h4 className="font-medium">{sizeType.charAt(0).toUpperCase() + sizeType.slice(1)}:</h4>
              <div className="flex gap-1 mt-1">
                {Array.isArray(sizes) && sizes.map((size) => (
                  <button key={size} className="px-2 py-1 border rounded hover:bg-gray-100">
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // For when size is a string or undefined
        <p>{product.size || 'Size not specified'}</p>
      )}
      <div className="mt-4"/>
      <HorizontalLine/>
      {product.display &&
        <div className="mt-4">
          <h3 className="font-semibold">Display</h3>
          <p>{product.display}</p>
        </div>
      }
    </section>
  )
}
