import { product } from "@/app/utils/product"

export default function ProductHeading() {
  return (
    <div className="py-4">
      <h1 className="font-semibold md:text-lg text-base">{product.name}</h1>
    </div>
  );
}
