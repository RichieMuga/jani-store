"use client";

import Link from "next/link";
import { Eye, ChevronDown, ChevronUp, Package, Store, CreditCard, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Order } from "./types";
import {
  getStatusColor,
  getPaymentStatusColor,
  formatCurrency,
  formatDate,
  getPaymentSummary,
} from "./utils";

interface OrderCardProps {
  order: Order;
  isExpanded: boolean;
  onToggle: (id: string) => void;
}

export default function OrderCard({ order, isExpanded, onToggle }: OrderCardProps) {
  const paymentSummary = getPaymentSummary(order.payments);

  return (
    <Collapsible
      open={isExpanded}
      onOpenChange={() => onToggle(order.id)}
    >
      <Card className="border border-border overflow-hidden">
        {/* Order Header - Always Visible */}
        <div className="p-6 bg-gray-50/50 border-b">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Order ID</p>
                <p className="font-mono text-sm">{order.id.slice(0, 8)}...</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="text-sm">{formatDate(order.orderDate)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="font-semibold">{formatCurrency(order.totalPrice)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge className={getStatusColor(order.orderStatus)}>
                {order.orderStatus}
              </Badge>
              <Badge
                variant="outline"
                className={getPaymentStatusColor(paymentSummary.status)}
              >
                {paymentSummary.status}
              </Badge>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="ml-2">
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </div>

        {/* Order Details - Expandable */}
        <CollapsibleContent>
          <div className="p-6 space-y-6">
            {/* Order Items */}
            <div>
              <h3 className="font-semibold mb-3">Order Items</h3>
              <div className="space-y-4">
                {order.orderItems.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                    {/* Product Image */}
                    <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                      {item.product.images.find((img) => img.isCover) ? (
                        <img
                          src={item.product.images.find((img) => img.isCover)?.imageUrl}
                          alt={item.product.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <Package className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div>
                          <h4 className="font-medium">{item.product.productName}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Store className="h-3 w-3" />
                            {item.product.store.storeName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(item.totalPrice)}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.quantity} x {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Payment Information */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Payment Information
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping:</span>
                    <span>{formatCurrency(order.shippingCost)}</span>
                  </div>
                  {parseFloat(order.discountAmount) > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount:</span>
                      <span>-{formatCurrency(order.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium pt-2 border-t">
                    <span>Total:</span>
                    <span>{formatCurrency(order.totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2">
                    <span className="text-muted-foreground">Payment Status:</span>
                    <Badge
                      variant="outline"
                      className={getPaymentStatusColor(paymentSummary.status)}
                    >
                      {paymentSummary.status}
                    </Badge>
                  </div>
                  {paymentSummary.method && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Payment Method:</span>
                      <span>{paymentSummary.method}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Information */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Delivery Information
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  {order.pickupStation ? (
                    <div>
                      <p className="font-medium">{order.pickupStation.stationName}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {order.pickupStation.address}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {order.pickupStation.city}
                      </p>
                      <Badge className="mt-2 bg-blue-100 text-blue-800">
                        Pickup Station
                      </Badge>
                    </div>
                  ) : order.shippingAddress ? (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Shipping to your address
                      </p>
                      <Badge className="mt-2 bg-green-100 text-green-800">
                        Home Delivery
                      </Badge>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No delivery information available
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* View Order Details Button */}
            <div className="flex justify-end">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/orders/${order.id}`}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Order Details
                </Link>
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
