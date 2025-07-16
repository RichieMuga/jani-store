"use client";

import {
  FiArrowLeft,
  FiEdit3,
  FiTruck,
  FiDollarSign,
  FiUser,
  FiShoppingBag,
  FiTag,
  FiMapPin,
} from "react-icons/fi";

export default function OrderDetails() {
  return (
    <div className="min-h-screen bg-white border border-primaryGreen shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <button className="p-2">
          <FiArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-semibold">Order details</h1>
        <button className="flex items-center gap-1 text-blue-600">
          <span className="text-sm">edit</span>
          <FiEdit3 className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-6">
        {/* Order Info */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-700">Order no: #1</span>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
              pending
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-700">Delivery mode:</span>
            <span className="font-medium">Motorbike KCW 123X</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiTruck className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">ETA:</span>
            </div>
            <span className="font-medium">20-06-2025</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiDollarSign className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">Price:</span>
            </div>
            <span className="font-medium">KES 190</span>
          </div>
        </div>

        <hr className="border-gray-200" />

        {/* Customer Info */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Customer info</h2>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <FiUser className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <div className="font-medium">Richie M.</div>
              <div className="text-sm text-gray-500">
                richiemugambi4@gmail.com
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FiShoppingBag className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700">3 item(s)</span>
          </div>

          <div className="flex items-center gap-3">
            <FiTag className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700">NO DISCOUNT APPLIED</span>
          </div>
        </div>

        <hr className="border-gray-200" />

        {/* Order Items */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Order items</h2>

          <div className="space-y-3">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-teal-700">Milk 500ml</div>
                  <div className="text-sm text-gray-500">Qty: 2</div>
                </div>
                <div className="font-semibold">50 KES</div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-teal-700">Milk 500ml</div>
                  <div className="text-sm text-gray-500">Qty: 2</div>
                </div>
                <div className="font-semibold">50 KES</div>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-gray-200" />

        {/* Delivery Note */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Delivery note</h2>

          <div className="flex items-start gap-3">
            <FiMapPin className="w-5 h-5 text-gray-600 mt-0.5" />
            <div>
              <div className="font-medium">Note:</div>
              <div className="text-gray-600">Leave at office</div>
            </div>
          </div>
        </div>

        <hr className="border-gray-200" />

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4 text-sm">
          <button className="flex-1 px-2 py-4 border border-primaryGreen text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
            Track order
          </button>
          <button className="flex-1 px-2 py-4 bg-primaryGreen text-white rounded-md hover:bg-teal-700 transition-colors">
            Edit order
          </button>
        </div>
      </div>
    </div>
  );
}
