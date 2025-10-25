import { product } from "@/app/utils/product"

export default function Capacity() {
  return (
    <div>
      <div className="flex justify-between mt-6">
        <h1 className="font-semibold">Capacity</h1>
        <button>Dropdown btn add</button>
      </div>
      <div className="flex gap-2 overflow-x-auto mt-2">
        {Object.entries(product.capacity).map(([cap, { isInStock, price }]) => (
          <button
            key={cap}
            className={`px-3 py-2 border rounded-md ${isInStock
                ? 'border-primaryGreen text-primaryGreen hover:bg-primaryGreen hover:text-white'
                : 'border-red-500 text-gray-500 cursor-not-allowed line-through'
              }`}
            disabled={!isInStock}
          >
            {cap} - KES{price}
          </button>
        ))}
      </div>
    </div>
  )
}
