import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { z } from "zod";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { Messages } from "@/lib/backend/messages";

// =====================================
// POST /api/shipments/[id]/return - Request or process return
// =====================================

const returnSchema = z.object({
  reason: z.string().min(10, "Return reason must be at least 10 characters"),
  notes: z.string().optional(),
  approve: z.boolean().optional(), // For admin/seller to approve
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = returnSchema.parse(body);

    const shipment = await prisma.shipment.findUnique({
      where: { id: params.id },
      include: {
        order: {
          include: {
            user: true,
            orderItems: {
              include: {
                product: {
                  include: {
                    store: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!shipment) {
      return NextResponse.json(
        { error: "Shipment not found" },
        { status: 404 },
      );
    }

    // Authorization check
    const isCustomer =
      session.user.role === "USER" && shipment.order.userId === session.user.id;
    const isSeller =
      session.user.role === "SELLER" &&
      shipment.order.orderItems.some(
        (item) => item.product.store.userId === session.user.id,
      );
    const isAdmin = session.user.role === "ADMIN";

    if (!isCustomer && !isSeller && !isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized to process return for this shipment" },
        { status: 403 },
      );
    }

    // Check if shipment can be returned
    if (!["DELIVERED", "OUT_FOR_DELIVERY"].includes(shipment.status)) {
      return NextResponse.json(
        { error: "Only delivered shipments can be returned" },
        { status: 400 },
      );
    }

    // Customer requesting return
    if (isCustomer && !validated.approve) {
      const updatedShipment = await prisma.shipment.update({
        where: { id: params.id },
        data: {
          returnRequested: true,
          returnReason: validated.reason,
          returnRequestedAt: new Date(),
          notes: validated.notes || shipment.notes,
        },
      });

      // Create tracking event
      await prisma.shipmentTracking.create({
        data: {
          shipmentId: params.id,
          status: "RETURNED",
          location: shipment.deliveryAddress || "Customer Location",
          description: `Return requested by customer. Reason: ${validated.reason}`,
          timestamp: new Date(),
        },
      });

      // update user inbox on website
      await Messages.returnRequested(
        session.user.id,
        shipment.orderId,
        shipment.id,
        validated.reason,
      );

      return NextResponse.json({
        message: "Return request submitted successfully. Awaiting approval.",
        data: updatedShipment,
      });
    }

    // Admin/Seller approving return
    if ((isAdmin || isSeller) && validated.approve) {
      if (!shipment.returnRequested) {
        return NextResponse.json(
          { error: "No return request found for this shipment" },
          { status: 400 },
        );
      }

      // Generate return tracking number
      const returnTrackingNumber = `RTN-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

      const updatedShipment = await prisma.shipment.update({
        where: { id: params.id },
        data: {
          returnApproved: true,
          returnApprovedAt: new Date(),
          returnTrackingNumber,
          status: "RETURNED",
        },
        include: {
          order: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  name: true,
                },
              },
            },
          },
        },
      });

      // Update order status
      await prisma.order.update({
        where: { id: shipment.orderId },
        data: { orderStatus: "CANCELLED" },
      });

      // Create tracking event
      await prisma.shipmentTracking.create({
        data: {
          shipmentId: params.id,
          status: "RETURNED",
          location: "Return Processing Center",
          description: `Return approved. Return tracking number: ${returnTrackingNumber}`,
          timestamp: new Date(),
        },
      });
      
      // send message to user inbox 
      await Messages.returnApproved(
        shipment.order.userId,
        shipment.orderId,
        shipment.id,
        returnTrackingNumber,
      );

      return NextResponse.json({
        message: "Return approved successfully",
        data: updatedShipment,
        returnTrackingNumber,
      });
    }

    return NextResponse.json(
      { error: "Invalid return operation" },
      { status: 400 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    console.error("Error processing return:", error);
    return NextResponse.json(
      { error: "Failed to process return" },
      { status: 500 },
    );
  }
}
