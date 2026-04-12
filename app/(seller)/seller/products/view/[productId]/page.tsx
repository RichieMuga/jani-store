"use client";

import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import {
  FaSave,
  FaTimes,
  FaBox,
  FaChartLine,
  FaHistory,
  FaUsers,
  FaStar,
  FaExclamationTriangle,
  FaCheckCircle,
  FaArrowUp,
  FaRegEdit,
  FaEye,
  FaArchive,
} from "react-icons/fa";

// Dummy data
const dummyProducts = [
  {
    id: "1",
    name: "Sapins milk",
    sku: "MLK001",
    status: "In stock",
    inStock: 10,
    pricePerUnit: 60,
    orders: 0,
    category: "Groceries",
    size: "Small",
    color: "White",
    capacity: "500 ml",
    unitsAvailable: 10,
    digital: false,
    whatsInBox: "2 bottles",
    currentStock: 10,
    lowStockAlert: 6,
    lastRestocked: "2 days ago",
    currentPrice: 60,
    costPrice: 45,
    profitMargin: "25%",
    totalSales: 127,
    revenue: 7230,
    recentActivities: [
      { type: "order", id: "127", status: "completed", time: "2 hours ago" },
      { type: "stock", units: 10, time: "2 days ago" },
      {
        type: "alert",
        message: "Low stock alert triggered",
        time: "2 hours ago",
      },
    ],
    totalCustomers: 80,
    averageCustomers: "34 (38%)",
    averageRating: 4.2,
    reviews: 57,
    imageUrl: "/sminnof.jpg?height=200&width=200",
  },
  {
    id: "juice002",
    name: "Orange Juice",
    sku: "JUC002",
    status: "Low stock",
    inStock: 3,
    pricePerUnit: 80,
    orders: 15,
    category: "Beverages",
    size: "Medium",
    color: "Orange",
    capacity: "1 L",
    unitsAvailable: 3,
    digital: false,
    whatsInBox: "1 bottle",
    currentStock: 3,
    lowStockAlert: 5,
    lastRestocked: "5 days ago",
    currentPrice: 80,
    costPrice: 50,
    profitMargin: "37.5%",
    totalSales: 200,
    revenue: 16000,
    recentActivities: [
      { type: "order", id: "128", status: "completed", time: "1 hour ago" },
      {
        type: "alert",
        message: "Low stock alert triggered",
        time: "1 hour ago",
      },
    ],
    totalCustomers: 100,
    averageCustomers: "40 (40%)",
    averageRating: 4.5,
    reviews: 70,
    imageUrl: "/placeholder.svg?height=200&width=200",
  },
];

export default function ProductDetailsPage({
  params,
}: {
  params: { productId: string };
}) {
  const { productId } = params;
  const product = dummyProducts.find((p) => String(p.id) === String(productId));

  if (!product) {
    return (
      <div className="p-6 text-center text-red-500">Product not found.</div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6">
      {/* Product Overview */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-row justify-between items-center mb-4">
          <div>
            <h1 className="font-bold">{product.name}</h1>
            <p className="text-xs text-gray-500">Sku: {product.sku}</p>
          </div>
          <span className="px-2 py-0.5 bg-primaryGreen text-white text-xs font-medium rounded-full">
            {product.status}
          </span>
        </div>

        <div>
          <div className="flex justify-center">
            <Image
              src={product.imageUrl || "/placeholder.svg"}
              alt={product.name}
              width={120}
              height={120}
              className="object-contain py-4"
            />
          </div>
          <div className="flex flex-row justify-between">
            <div className="text-center">
              <p className="text-3xl font-bold text-primaryGreen">
                {product.inStock}
              </p>
              <p className="text-xs text-darkGray">In stock</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">KES {product.pricePerUnit}</p>
              <p className="text-xs text-gray-500">Price per unit</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-linkBlue">{product.orders}</p>
              <p className="text-xs ext-darkGray">Orders</p>
            </div>
          </div>
        </div>
      </div>

      {/* Product Information */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaBox className="text-gray-600 h-4 w-4" /> Product Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Product name:</span>
            <span>{product.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Category:</span>
            <span>{product.category}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Size:</span>
            <span>{product.size}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Color:</span>
            <span>{product.color}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Capacity:</span>
            <span>{product.capacity}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Price:</span>
            <span>KES {product.pricePerUnit}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Units available:</span>
            <span>{product.unitsAvailable}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Digital:</span>
            <span>{product.digital ? "Yes" : "No"}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Whats in box:</span>
            <span>{product.whatsInBox}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">SKU:</span>
            <span>{product.sku}</span>
          </div>
        </div>
      </div>

      {/* Inventory Management */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaBox className="text-gray-600 h-4 w-4" /> Inventory Management
        </h2>
        <div className="grid gap-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Current stock:</span>
            <span>{product.currentStock} units</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Low stock alert:</span>
            <span>{product.lowStockAlert} units</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Last restocked:</span>
            <span>{product.lastRestocked}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Status:</span>
            <span className="px-2 py-0.5 bg-primaryGreen text-white text-xs rounded-full">
              {product.status}
            </span>
          </div>
          <Separator className="my-4" />
          <button className="w-full px-3 py-1.5 border border-primaryGreen text-primaryGreen text-sm rounded-md hover:bg-primaryGreen hover:text-white">
            Update stock level
          </button>
        </div>
      </div>

      {/* Pricing & Performance */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaChartLine className="text-gray-600 h-4 w-4" /> Pricing &
          Performance
        </h2>
        <div className="grid gap-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Current price:</span>
            <span>KES {product.currentPrice}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Cost price:</span>
            <span>KES {product.costPrice}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Profit margin:</span>
            <span>{product.profitMargin}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Total sales:</span>
            <span>{product.totalSales} orders</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Revenue:</span>
            <span>KES {product.revenue}</span>
          </div>
          <Separator className="my-4" />
          <button className="w-full px-3 py-1.5 border border-primaryGreen text-primaryGreen text-sm rounded-md hover:bg-primaryGreen hover:text-white">
            Update pricing
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaHistory className="text-gray-600 h-4 w-4" /> Recent activity
        </h2>
        <div className="grid gap-3">
          {product.recentActivities.map((activity, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-2 bg-gray-50 rounded-md"
            >
              {activity.type === "order" && (
                <FaCheckCircle className="text-primaryGreen h-4 w-4" />
              )}
              {activity.type === "stock" && (
                <FaArrowUp className="text-blue-500 h-4 w-4" />
              )}
              {activity.type === "alert" && (
                <FaExclamationTriangle className="text-yellow-500 h-4 w-4" />
              )}
              <div className="flex-1 text-xs">
                {activity.type === "order" && (
                  <p>
                    Order #{activity.id}{" "}
                    <span className="font-medium">{activity.status}</span>
                  </p>
                )}
                {activity.type === "stock" && (
                  <p>Stock update to {activity.units} units</p>
                )}
                {activity.type === "alert" && <p>{activity.message}</p>}
              </div>
              <span className="text-xs text-gray-500">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Insights */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <FaUsers className="text-gray-600 h-4 w-4" /> Customer insights
        </h2>
        <div className="grid gap-2 text-xs">
          <div className="flex justify-between">
            <span className="font-medium">Total customers:</span>
            <span>{product.totalCustomers}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Avarage customers:</span>
            <span>{product.averageCustomers}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Average Rating:</span>
            <div className="flex items-center gap-1">
              <span>{product.averageRating}/5</span>
              <FaStar className="text-yellow-400 h-3 w-3" />
            </div>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Reviews:</span>
            <span>{product.reviews}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col md:flex-row justify-center gap-4 mt-6">
        <button className="px-4 py-2 bg-primaryGreen text-white text-sm rounded-md hover:bg-teal-700 flex items-center justify-center gap-2">
          <FaRegEdit className="h-4 w-4" /> Edit Product details
        </button>
        <button className="px-4 py-2 border border-primaryGreen text-primaryGreen text-sm rounded-md hover:bg-primaryGreen hover:text-white flex items-center justify-center gap-2">
          <FaEye className="h-4 w-4" /> View orders
        </button>
        <button className="px-4 py-2 border border-red text-red text-sm rounded-md hover:bg-red hover:text-white flex items-center justify-center gap-2">
          <FaArchive className="h-4 w-4" /> Archive
        </button>
      </div>
    </div>
  );
}
