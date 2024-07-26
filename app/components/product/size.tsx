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

type ProductSize = SizeWithDimensions | SizeWithSizes | string;

export default function Capacity() {
  const renderSize = () => {
    const size = product.size as ProductSize;

    if (typeof size === 'string') {
      return <p>{size}</p>;
    }

    if (typeof size === 'object' && 'dimensions' in size) {
      return (
        <div className="my-4">
          <p>Dimensions: {`${size.dimensions.length} x ${size.dimensions.width} x ${size.dimensions.height}`}</p>
          <p>Weight: {size.weight}</p>
        </div>
      );
    }

    if (typeof size === 'object') {
      return (
        <div className="flex gap-2 overflow-x-auto">
          {Object.entries(size).map(([sizeType, sizes]) => (
            <div key={sizeType}>
              <h4 className="font-medium">{sizeType.charAt(0).toUpperCase() + sizeType.slice(1)}:</h4>
              <div className="flex gap-1 mt-1">
                {Array.isArray(sizes) && sizes.map((sizeItem) => (
                  <button key={sizeItem} className="px-2 py-1 border rounded hover:bg-gray-100">
                    {sizeItem}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <section className="mt-4">
      <h3 className="font-semibold">Size</h3>
      {renderSize()}
      <div className="mt-4"/>
      <HorizontalLine/>
      {product.display &&
        <div>
 Type error: Property 'dimensions' does not exist on type 'string'.
   6 |     <section className="mt-4">
   7 |       <h3 className="font-semibold">Size</h3>
>  8 |       {product.size.dimensions ? (
     |                     ^
   9 |         // For laptops or items with dimensions
  10 |         <div className="my-4">
  11 |           <p>Dimensions: {`${product.size.dimensions.length} x ${product.size.dimensions.width} x ${product.size.dimensions.height}`}</p>
Error: Command "npm run build" exited with 1         <h3 className="font-semibold">Display</h3>
          <p>{product.display}</p>
        </div>
      }
    </section>
  )
}
