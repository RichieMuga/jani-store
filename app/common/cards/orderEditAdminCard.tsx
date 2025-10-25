"use client";

interface OrderEditCardProps {
  name: string;
  quantity: number;
  price: string;
  isReadOnly?: boolean;
}

export function OrderEditCard({
  name,
  quantity,
  price,
  isReadOnly = false,
}: OrderEditCardProps) {
  return (
    <div
      className={`border border-gray-200 rounded-lg p-4 ${isReadOnly ? "bg-gray-50" : "bg-white"}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div
            className={`font-medium ${isReadOnly ? "text-gray-600" : "text-gray-900"}`}
          >
            {name}
          </div>
          <div className="text-sm text-gray-500">Qty: {quantity}</div>
        </div>
        <div
          className={`font-semibold ${isReadOnly ? "text-gray-600" : "text-gray-900"}`}
        >
          {price}
        </div>
      </div>
    </div>
  );
}
