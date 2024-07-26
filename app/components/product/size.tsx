import { product } from "@/app/utils/product"
import HorizontalLine from "@/app/components/ui/horizontal-line"

interface Dimensions {
  length: number;
  width: number;
  height: number;
}

interface SizeWithDimensions {
  dimensions: Dimensions;
  weight: string;
}

interface SizeWithSizes {
  [key: string]: string[];
}


export default function Capacity() {
  const renderSize = () => {
    if (typeof product.size === 'string') {
      return <p>{product.size}</p>;
    }

    if ('dimensions' in product.size) {
      const size = product.size as SizeWithDimensions;
      return (
        <div className="my-4">
          <p>Dimensions: {`${size.dimensions.length} x ${size.dimensions.width} x ${size.dimensions.height}`}</p>
          <p>Weight: {size.weight}</p>
        </div>
      );
    }

    return (
      <div className="flex gap-2 overflow-x-auto">
        {Object.entries(product.size as SizeWithSizes).map(([sizeType, sizes]) => (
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
    );
  };

  return (
    <section className="mt-4">
      <h3 className="font-semibold">Size</h3>
      {renderSize()}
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
