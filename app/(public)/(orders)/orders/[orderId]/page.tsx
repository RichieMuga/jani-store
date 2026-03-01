"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle2,
  Package,
  MapPin,
  Phone,
  Mail,
  Clock,
} from "lucide-react";
import { openLoginModal } from "@/lib/frontend/features/modals/loginModalSlice";
import { useDispatch } from "react-redux";

interface OrderDetailsPageProps {
  params: {
    orderId: string;
  };
}

interface OrderData {
  id: string;
  userId: string;
  orderDate: string;
  shippingAddressId: string | null;
  pickupStationId: string | null;
  subtotal: string;
  shippingCost: string;
  tax: string;
  discountAmount: string;
  totalPrice: string;
  orderStatus: string;
  paidAt: string | null;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  orderItems: Array<{
    id: string;
    productId: string;
    quantity: number;
    unitPrice: string;
    totalPrice: string;
    product: {
      id: string;
      productName: string;
      price: string;
      images: Array<{
        imageUrl: string;
        isCover: boolean;
      }>;
    };
  }>;
  payments: Array<{
    id: string;
    paymentMethod: string;
    amount: string;
    paymentStatus: string;
    paymentDate: string;
  }>;
}

interface ShippingAddress {
  id: string;
  phoneNumber: string;
  city: string;
  region: string;
  houseNumber: string;
  additionalInformation: string | null;
}

interface PickupStation {
  id: string;
  stationName: string;
  stationCode: string;
  address: string;
  city: string;
  region: string;
  phoneNumber: string;
  email: string;
  operatingHours: string;
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { orderId } = params;
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [shippingInfo, setShippingInfo] = useState<
    ShippingAddress | PickupStation | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const dispatch = useDispatch();
  
  useEffect(() => {
    const fetchOrderData = async () => {
      try {
        setLoading(true);
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

        // Fetch order data
        const orderResponse = await fetch(`${baseUrl}/api/orders/${orderId}`);
        if (!orderResponse.ok) {
          throw new Error("Failed to fetch order data");
        }
        const orderResult = await orderResponse.json();
        setOrderData(orderResult.data);

        // Fetch shipping info based on what's available
        if (orderResult.data.shippingAddressId) {
          const addressResponse = await fetch(
            `${baseUrl}/api/shipping-addresses/${orderResult.data.shippingAddressId}`,
          );
          if (addressResponse.ok) {
            const addressResult = await addressResponse.json();
            setShippingInfo(addressResult.data);
          }
        } else if (orderResult.data.pickupStationId) {
          const stationResponse = await fetch(
            `${baseUrl}/api/pickup-stations/${orderResult.data.pickupStationId}`,
          );
          if (stationResponse.ok) {
            const stationResult = await stationResponse.json();
            setShippingInfo(stationResult.data);
          }
        }
      } catch (err) {
        dispatch(openLoginModal());
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("[Order Details] Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderData();
  }, [orderId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "PAID":
      case "COMPLETED":
        return "text-green-600 bg-green-50 border-green-200";
      case "PENDING":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "PROCESSING":
        return "text-blue-600 bg-blue-50 border-blue-200";
      case "SHIPPED":
        return "text-purple-600 bg-purple-50 border-purple-200";
      case "DELIVERED":
        return "text-emerald-600 bg-emerald-50 border-emerald-200";
      case "CANCELLED":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primaryGreen" />
          <p className="text-lg font-medium text-gray-700">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50">
        <Card className="p-8 max-w-md shadow-xl text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <Package className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-red-600">Error</h2>
          <p className="text-gray-600">
            {error || "Failed to load order data"}
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="bg-red-600 hover:bg-red-700"
          >
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  const isPickupStation = orderData.pickupStationId !== null;
  const payment = orderData.payments[0];

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Success Header */}
        <Card className="p-6 md:p-8 mb-6 border-2 border-primaryGreen shadow-lg">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Your order is confirmed!
                </h1>
                <p
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border mt-2 ${getStatusColor(orderData.orderStatus)}`}
                >
                  {orderData.orderStatus}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="font-semibold text-lg">
                Thank you, {orderData.user.firstName} {orderData.user.lastName}!
              </h2>
              <p className="text-gray-600">
                For shopping with Jani Store. Your order has been confirmed and
                will be{" "}
                {isPickupStation ? (
                  <span>ready for pickup at your selected station</span>
                ) : (
                  <span>
                    shipped in the next{" "}
                    <span className="font-semibold">4 days</span>
                  </span>
                )}
                .
              </p>
            </div>
          </div>
        </Card>

        {/* Order Details */}
        <Card className="p-6 md:p-8 mb-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-primaryGreen">
            Order Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <Clock className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Order Date</p>
                  <p className="font-medium">
                    {formatDate(orderData.orderDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Package className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Order Number</p>
                  <p className="font-medium font-mono">{orderId.slice(-12)}</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <Mail className="w-5 h-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{orderData.user.email}</p>
                </div>
              </div>
              {payment && (
                <div>
                  <p className="text-sm text-gray-500">Payment Method</p>
                  <div className="flex items-center gap-2 mt-1">
                    {payment.paymentMethod === "MPESA" && (
                      <Image
                        src="/payment-logo/logos_mpesa.svg"
                        alt="M-Pesa"
                        width={40}
                        height={40}
                      />
                    )}
                    <span className="font-medium">{payment.paymentMethod}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Shipping/Pickup Information */}
        <Card className="p-6 md:p-8 mb-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-primaryGreen flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            {isPickupStation ? "Pickup Station" : "Shipping Address"}
          </h3>
          {shippingInfo && (
            <div className="bg-gray-50 rounded-lg p-4">
              {isPickupStation && "stationName" in shippingInfo ? (
                <div className="space-y-2">
                  <p className="font-semibold text-lg">
                    {shippingInfo.stationName}
                  </p>
                  <p className="text-gray-700">{shippingInfo.address}</p>
                  <p className="text-gray-700">
                    {shippingInfo.city}, {shippingInfo.region}
                  </p>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <p className="text-sm">{shippingInfo.phoneNumber}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <p className="text-sm">{shippingInfo.operatingHours}</p>
                  </div>
                </div>
              ) : (
                "houseNumber" in shippingInfo && (
                  <div className="space-y-2">
                    <p className="font-semibold">
                      House Number: {shippingInfo.houseNumber}
                    </p>
                    <p className="text-gray-700">
                      {shippingInfo.city}, {shippingInfo.region}
                    </p>
                    {shippingInfo.additionalInformation && (
                      <p className="text-gray-600 text-sm">
                        {shippingInfo.additionalInformation}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <p className="text-sm">{shippingInfo.phoneNumber}</p>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </Card>

        {/* Order Items */}
        <Card className="p-6 md:p-8 mb-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-primaryGreen">
            Order Items
          </h3>
          <div className="space-y-4">
            {orderData.orderItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-shrink-0">
                  <Image
                    src={
                      item.product.images.find((img) => img.isCover)
                        ?.imageUrl ||
                      item.product.images[0]?.imageUrl ||
                      "/placeholder.png"
                    }
                    alt={item.product.productName}
                    width={100}
                    height={100}
                    className="rounded-lg object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-lg mb-2">
                    {item.product.productName}
                  </h4>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Quantity:</span>
                      <span className="font-medium">{item.quantity}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Unit Price:</span>
                      <span className="font-medium">
                        KES {parseFloat(item.unitPrice).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0 text-right">
                  <p className="font-bold text-lg text-primaryGreen">
                    KES {parseFloat(item.totalPrice).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Order Summary */}
        <Card className="p-6 md:p-8 mb-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-primaryGreen">
            Order Summary
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal:</span>
              <span className="font-medium">
                KES {parseFloat(orderData.subtotal).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Shipping Fee:</span>
              <span className="font-medium">
                KES {parseFloat(orderData.shippingCost).toFixed(2)}
              </span>
            </div>
            {parseFloat(orderData.tax) > 0 && (
              <div className="flex justify-between text-gray-700">
                <span>Tax:</span>
                <span className="font-medium">
                  KES {parseFloat(orderData.tax).toFixed(2)}
                </span>
              </div>
            )}
            {parseFloat(orderData.discountAmount) > 0 && (
              <div className="flex justify-between text-primaryGreen">
                <span>Discount:</span>
                <span className="font-medium">
                  -KES {parseFloat(orderData.discountAmount).toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold pt-3 border-t-2 border-gray-200">
              <span>Total:</span>
              <span className="text-primaryGreen">
                KES {parseFloat(orderData.totalPrice).toFixed(2)}
              </span>
            </div>
          </div>
        </Card>

        {/* Footer Message */}
        <Card className="p-6 md:p-8 shadow-lg">
          <div className="space-y-4 text-center">
            <p className="font-medium text-gray-700">
              We&apos;ll be sending a shipping confirmation email when the item
              is shipped successfully. Meanwhile feel free to track your order
              with the button below.
            </p>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
              Track Your Order
            </Button>
          </div>
          <div className="flex flex-col gap-2 mt-6 pt-6 border-t">
            <p className="font-bold text-gray-900">
              Thank you for shopping with us,
            </p>
            <p className="text-gray-700">Jani Team.</p>
          </div>
        </Card>
      </div>
    </main>
  );
}
