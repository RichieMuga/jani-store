export interface Shipment {
  id: string;
  shipmentId: string;
  trackingNumber: string | null;
  status: string;
  carrier: string;
  carrierName: string | null;
  isPickup: boolean;
  pickupStationId: string | null;
  deliveryAddress: string | null;
  packageCount: number;
  shippingCost: string | number | null;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  createdAt: string;
  order: {
    pickupStationId: string | null;
    shippingAddress: {
      houseNumber?: string;
      city?: string;
      region?: string;
      phoneNumber?: string;
    } | null;
    user: {
      name?: string | null;
      email?: string;
      phone_number?: string;
    };
  };
}
