"use client"

import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/lib/frontend/store"
import { closeEditModal } from "@/lib/frontend/features/modals/shipmentModalSlice"
import { dummyShipments } from "@/lib/frontend/mockData/shipment-dummy-data"
import { FiX } from "react-icons/fi"
import { FiPackage, FiMapPin, FiUser, FiBox, FiCalendar } from "react-icons/fi"

export default function EditShipmentModal() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state: RootState) => state.shipments.isEditOpen)
  const editingShipmentId = useSelector((state: RootState) => state.shipments.editingShipmentId)

  const shipment = dummyShipments.find((s) => s.id === editingShipmentId)

  if (!isOpen || !shipment) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-background p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <FiPackage className="text-primaryGreen" size={24} />
            <h2 className="text-2xl font-bold text-foreground">Edit Shipment -{shipment.trackingNumber}</h2>
          </div>
          <button onClick={() => dispatch(closeEditModal())} className="rounded-md p-1 hover:bg-secondary">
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
                  defaultValue={shipment.trackingNumber}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Carrier <span className="text-red-500">*</span>
                </label>
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground">
                  <option selected>{shipment.carrier}</option>
                  <option>Wells Fargo</option>
                  <option>FedEx</option>
                  <option>DHL</option>
                  <option>UPS</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">Initial status</label>
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground">
                  <option selected>{shipment.status.charAt(0).toUpperCase() + shipment.status.slice(1)}</option>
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
                  defaultValue={shipment.shippingCost}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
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
                  defaultValue={shipment.originalAddress}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Destination Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  defaultValue={shipment.destinationAddress}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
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
                  defaultValue={shipment.customerName}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">
                  Phone number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  defaultValue={shipment.phoneNumber}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  defaultValue={shipment.email}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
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
                  defaultValue={shipment.packageContents}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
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
                    defaultValue={shipment.weight}
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Dimensions L X W X H <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    defaultValue={shipment.dimensions}
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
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
                  defaultValue={shipment.estimatedDeliveryDate}
                  placeholder="dd/mm/yyyy"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground">Actual Delivery Date (if delivered)</label>
                <input
                  type="text"
                  defaultValue={shipment.actualDeliveryDate || ""}
                  placeholder="dd/mm/yyyy"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 border-t border-border pt-6">
            <button
              type="button"
              onClick={() => dispatch(closeEditModal())}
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
