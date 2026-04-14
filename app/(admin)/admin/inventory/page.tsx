import {
  FiChevronDown,
  FiSearch,
  FiPlus,
  FiCheckCircle,
  FiAlertTriangle,
  FiXCircle,
} from "react-icons/fi";
import InventoryCard, {
  type InventoryCardProps,
} from "@/app/common/cards/inventoryAdminCard";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin";

export default function InventoryPage() {
  const products: InventoryCardProps[] = [
    {
      name: "Del monte juice",
      sku: "JCE",
      status: "In Stock",
      category: "Beverages",
      lastRestocked: "7 days ago",
      currentUnits: 43,
      totalUnits: 50,
      price: 6353,
      imageUrl: "/placeholder.svg?height=64&width=64",
    },
    {
      name: "Del monte juice",
      sku: "JCE",
      status: "In Stock",
      category: "Beverages",
      lastRestocked: "7 days ago",
      currentUnits: 43,
      totalUnits: 50,
      price: 6353,
      imageUrl: "/placeholder.svg?height=64&width=64",
    },
    {
      name: "Del monte juice",
      sku: "JCE",
      status: "In Stock",
      category: "Beverages",
      lastRestocked: "7 days ago",
      currentUnits: 43,
      totalUnits: 50,
      price: 6353,
      imageUrl: "/placeholder.svg?height=64&width=64",
    },
    {
      name: "Del monte juice",
      sku: "JCE",
      status: "In Stock",
      category: "Beverages",
      lastRestocked: "7 days ago",
      currentUnits: 43,
      totalUnits: 50,
      price: 6353,
      imageUrl: "/placeholder.svg?height=64&width=64",
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 p-6 md:p-8 lg:p-10">
        {/* Stock Overview */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Stock Overview</h2>
          <div className="flex flex-row justify-between mb-6">
            {/* Total Products Card */}
            <div className="bg-primaryGreen-light p-4 rounded-lg shadow-sm flex flex-col justify-between">
              <span className="text-4xl font-bold text-primaryGreen">4</span>
              <span className="text-primaryGreen text-sm">Total Products</span>
            </div>
            {/* Total Value Card */}
            <div className="bg-primaryGreen-light p-4 rounded-lg shadow-sm flex flex-col justify-between">
              <span className="text-4xl font-bold text-primaryGreen">
                KES 2,535
              </span>
              <span className="text-primaryGreen text-sm">Total value</span>
            </div>
            {/* Empty card for layout consistency on larger screens */}
            <div className="hidden lg:block"></div>
          </div>

          <div className="flex flex-row justify-between">
            {/* In Stock Card */}
            <div className="bg-customGray p-4 rounded-lg shadow-sm flex flex-col items-center justify-center text-center">
              <div className="flex items-center gap-2 mb-1">
                <FiCheckCircle color="#34A853" />
                <span className="text-xl font-bold">2</span>
              </div>
              <span className="text-gray-600 text-sm">In stock</span>
            </div>
            {/* Low Stock Card */}
            <div className="bg-customGray p-4 rounded-lg shadow-sm flex flex-col items-center justify-center text-center">
              <div className="flex items-center gap-2 mb-1">
                <FiAlertTriangle color="#F58E47" />
                <span className="text-xl font-bold">2</span>
              </div>
              <span className="text-red text-sm">Low stock</span>
            </div>
            {/* Out of Stock Card */}
            <div className="bg-customGray p-4 rounded-lg shadow-sm flex flex-col items-center justify-center text-center">
              <div className="flex items-center gap-2 mb-1">
                <FiXCircle color="#EB5F4D" />
                <span className="text-xl font-bold">2</span>
              </div>
              <span className="text-gray-600 text-sm">Out of stock</span>
            </div>
          </div>
        </section>

        <hr className="border-t border-gray-200 my-8" />

        {/* Search and Filters */}
        <section className="mb-8">
          <div className="relative mb-4">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search product and sku"
              className="w-full pl-10 pr-4 py-2 border border-customDarkBorder rounded-md focus:outline-none focus:ring-1 focus:ring-primaryGreen"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                All Status
              </label>
              <div className="relative">
                <select
                  id="status"
                  className="block w-full pl-3 pr-10 py-2 text-base border border-primaryGreen rounded-md focus:outline-none focus:ring-1 focus:ring-primaryGreen appearance-none bg-white"
                >
                  <option>All status</option>
                  <option>In Stock</option>
                  <option>Low Stock</option>
                  <option>Out of Stock</option>
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                All category
              </label>
              <div className="relative">
                <select
                  id="category"
                  className="block w-full pl-3 pr-10 py-2 text-base border border-primaryGreen rounded-md focus:outline-none focus:ring-1 focus:ring-primaryGreen appearance-none bg-white"
                >
                  <option>All categories</option>
                  <option>Beverages</option>
                  <option>Snacks</option>
                  <option>Electronics</option>
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label
                htmlFor="organize"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Organize by
              </label>
              <div className="relative">
                <select
                  id="organize"
                  className="block w-full pl-3 pr-10 py-2 text-base border border-primaryGreen rounded-md focus:outline-none focus:ring-1 focus:ring-primaryGreen appearance-none bg-white"
                >
                  <option>All status</option>
                  <option>Name (A-Z)</option>
                  <option>Name (Z-A)</option>
                  <option>Price (Low to High)</option>
                  <option>Price (High to Low)</option>
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button className="px-4 py-2 border border-primaryGreen text-primaryGreen rounded-md text-sm font-medium hover:bg-primaryGreen/10 transition-colors">
              Clear filter
            </button>
          </div>
        </section>

        <hr className="border-t border-gray-200 my-8" />

        {/* Product List */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Products(500)</h2>
            <button className="flex items-center gap-2 px-4 py-2 bg-primaryGreen text-white rounded-md text-sm font-medium hover:bg-primaryGreen/90 transition-colors">
              <FiPlus className="w-4 h-4" />
              Add product
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-4">showing 1-20 of 500</p>

          <div className="grid gap-4">
            {products.map((product, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 bg-white"
              >
                <InventoryCard {...product} />
              </div>
            ))}
          </div>
        </section>
        {/*<PaginationAdmin /> */}
        {/* Pagination */}
      </main>
    </div>
  );
}
