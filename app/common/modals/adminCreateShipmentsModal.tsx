"use client"

import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/lib/frontend/store"
import { closeCreateModal } from "@/lib/frontend/features/modals/shipmentModalSlice"
import { FiX } from "react-icons/fi"
import { FiPackage, FiMapPin, FiUser, FiBox, FiCalendar } from "react-icons/fi"

export default function CreateShipmentModal() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.shipments.isCreateOpen)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-background p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <FiPackage className="text-primaryGreen" size={24} />
            <h2 className="text-2xl font-bold text-foreground">Create Shipment</h2>
          </div>
          <button onClick={() => dispatch(closeCreateModal())} className="rounded-md p-1 hover:bg-secondary">
            <FiX size={24} />
          </button>
        </div>

        <form className="space-y-6">
          {/* Shipment Details */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <FiPackage size={20} className="text-primaryGreen" />
              Shipment Details
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Tracking number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter tracking number"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Carrier <span className="text-red-500">*</span>
                </label>
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground">
                  <option>Wells Fargo</option>
                  <option>FedEx</option>
                  <option>DHL</option>
                  <option>UPS</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">Initial status</label>
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground">
                  <option>Pending</option>
                  <option>In Transit</option>
                  <option>Delivered</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Shipping cost <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  placeholder="KES 0"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
            </div>
          </div>

          {/* Route Information */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <FiMapPin size={20} className="text-primaryGreen" />
              Route Information
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Original Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter origin address"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Destination Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter destination address"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <FiUser size={20} className="text-primaryGreen" />
              Customer Information
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter customer name"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Phone number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="+254712345678"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="customer@gmail.com"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
            </div>
          </div>

          {/* Package Information */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <FiBox size={20} className="text-primaryGreen" />
              Package Information
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Package Contents <span className="text-red-500">*</span>
                </label>
                <textarea
                  placeholder="Describe the product contents eg. Electronics 3-items"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Weight <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2.5 Kgs"
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Dimensions L X W X H <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 30 x 20 x 10"
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <FiCalendar size={20} className="text-primaryGreen" />
              Delivery Information
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Estimated Delivery Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="dd/mm/yyyy"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">Priority level</label>
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground">
                  <option>Standard</option>
                  <option>Express</option>
                  <option>Overnight</option>
                </select>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Additional Information</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Notes/ Special Instructions (Optional)
                </label>
                <textarea
                  placeholder="Any special instructions or notes about this shipment"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-foreground">Insurance Value (Optional)</label>
                  <input
                    type="number"
                    placeholder="KES 0"
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">Reference number (Optional)</label>
                  <input
                    type="text"
                    placeholder="Initial reference number"
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 border-t border-border pt-6">
            <button
              type="button"
              onClick={() => dispatch(closeCreateModal())}
              className="flex-1 rounded-md border border-primaryGreen px-4 py-2 text-primaryGreen hover:bg-primaryGreen/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-md bg-primaryGreen px-4 py-2 text-white hover:bg-opacity-90"
            >
              Create Shipment
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
