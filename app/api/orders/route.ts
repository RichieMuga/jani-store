import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";
import { OrderStatus, UserRole } from "@prisma/client";
import { Messages } from "@/lib/backend/messages";

// Validation schemas
const createOrderSchema = z
  .object({
    shippingAddressId: z.string().optional().nullable(),
    pickupStationId: z.string().optional().nullable(),
    shippingMethod: z.enum(["home-delivery", "pickup-station"]).optional(),
    shippingCost: z.number().optional().default(0),
    promoId: z.string().optional().nullable(),
    items: z
      .array(
        z.object({
          productId: z.string(),
          quantity: z.number().int().positive(),
        }),
      )
      .min(1, "At least one item is required"),
    // NEW: Payment info for payment-first flow
    paymentStatus: z.string().optional(),
    mpesaReceiptNumber: z.string().optional(),
    checkoutRequestId: z.string().optional(),
  })
  .refine(
    (data) => {
      // Require either shipping address or pickup station
      if (data.shippingMethod === "home-delivery" && !data.shippingAddressId) {
        return false;
      }
      if (data.shippingMethod === "pickup-station" && !data.pickupStationId) {
        return false;
      }
      return true;
    },
    {
      message:
        "Either shippingAddressId (for home delivery) or pickupStationId (for pickup) is required",
    },
  );

// POST /api/orders - Create new order (Authenticated users)
export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = createOrderSchema.parse(body);

    // Validate shipping address if provided
    if (validated.shippingAddressId) {
      const address = await prisma.shippingAddress.findUnique({
        where: { id: validated.shippingAddressId },
      });

      if (!address) {
        return NextResponse.json(
          { error: "Shipping address not found" },
          { status: 404 },
        );
      }

      if (address.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Unauthorized access to shipping address" },
          { status: 403 },
        );
      }
    }

    // Validate pickup station if provided
    if (validated.pickupStationId) {
      const station = await prisma.pickupStation.findUnique({
        where: { id: validated.pickupStationId },
      });

      if (!station) {
        return NextResponse.json(
          { error: "Pickup station not found" },
          { status: 404 },
        );
      }
    }

    // Fetch products and calculate totals
    const productIds = validated.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: {
        store: true,
      },
    });

    if (products.length !== validated.items.length) {
      return NextResponse.json(
        { error: "One or more products not found" },
        { status: 404 },
      );
    }

    // Calculate subtotal and validate stock
    let subtotal = 0;
    const orderItemsData = validated.items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }

      // IMPORTANT: Check stock availability
      if (product.stockQuantity < item.quantity) {
        throw new Error(
          `Insufficient stock for ${product.productName}. Available: ${product.stockQuantity}, Requested: ${item.quantity}`,
        );
      }

      const itemTotal = Number(product.price) * item.quantity;
      subtotal += itemTotal;

      return {
        orderItemId: `OI-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice: itemTotal,
      };
    });

    // Apply promo if provided
    let discountAmount = 0;
    let promo = null;
    if (validated.promoId) {
      promo = await prisma.promo.findUnique({
        where: { id: validated.promoId },
      });

      if (promo && promo.status === "ACTIVE") {
        const now = new Date();
        if (now >= promo.startDate && now <= promo.endDate) {
          // Check usage limits
          const userUsage = await prisma.userPromoUsage.findUnique({
            where: {
              userId_promoId: {
                userId: session.user.id,
                promoId: promo.id,
              },
            },
          });

          if (userUsage && userUsage.usedCount >= promo.perUserLimit) {
            return NextResponse.json(
              { error: "Promo usage limit reached" },
              { status: 400 },
            );
          }

          if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
            return NextResponse.json(
              { error: "Promo usage limit reached" },
              { status: 400 },
            );
          }

          // Calculate discount
          if (subtotal >= Number(promo.minimumPurchase)) {
            if (promo.promoType === "PERCENTAGE") {
              discountAmount = (subtotal * Number(promo.discountValue)) / 100;
              if (promo.maxDiscountAmount) {
                discountAmount = Math.min(
                  discountAmount,
                  Number(promo.maxDiscountAmount),
                );
              }
            } else if (promo.promoType === "FIXED_AMOUNT") {
              discountAmount = Number(promo.discountValue);
            }
          }
        }
      }
    }

    // Use shipping cost from request or default to 0
    const shippingCost = validated.shippingCost || 0;
    const tax = 0; // TODO: Implement tax calculation if needed
    const totalPrice = subtotal + shippingCost + tax - discountAmount;

    // CRITICAL: Determine if we should decrement stock now
    // Only decrement stock if payment is already completed (payment-first flow)
    const shouldDecrementStock = validated.paymentStatus === "COMPLETED";

    console.log("[Orders API] Stock decrement decision:", {
      shouldDecrementStock,
      paymentStatus: validated.paymentStatus,
      hasReceipt: !!validated.mpesaReceiptNumber,
    });

    // Prepare order data
    const orderData: any = {
      userId: session.user.id,
      subtotal,
      shippingCost,
      tax,
      discountAmount,
      totalPrice,
      promoId: validated.promoId,
      // Set order status based on payment status
      orderStatus: shouldDecrementStock
        ? OrderStatus.PROCESSING
        : OrderStatus.PENDING,
      orderItems: {
        create: orderItemsData,
      },
    };

    // Add shipping address or pickup station
    if (validated.shippingAddressId) {
      orderData.shippingAddressId = validated.shippingAddressId;
    }

    if (validated.pickupStationId) {
      orderData.pickupStationId = validated.pickupStationId;
    }

    // Create order with transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: orderData,
        include: {
          orderItems: true,
          shippingAddress: validated.shippingAddressId ? true : false,
          pickupStation: validated.pickupStationId ? true : false,
        },
      });

      if (shouldDecrementStock) {
        await Messages.orderConfirmed(
          session.user.id,
          newOrder.id,
          `#${newOrder.id.slice(-8).toUpperCase()}`,
          tx, // Pass transaction client
        );

        if (validated.promoId && promo) {
          await Messages.promoApplied(
            session.user.id,
            newOrder.id,
            promo.promoCode,
            discountAmount.toString(),
            tx, // Pass transaction client
          );
        }
      } else {
        await Messages.orderPending(
          session.user.id,
          newOrder.id,
          `#${newOrder.id.slice(-8).toUpperCase()}`,
          tx, // Pass transaction client
        );
      }

      // CRITICAL: Only update stock if payment is completed
      if (shouldDecrementStock) {
        console.log(
          "[Orders API] Decrementing stock for paid order:",
          newOrder.id,
        );

        for (const item of validated.items) {
          const updatedProduct = await tx.product.update({
            where: { id: item.productId },
            data: {
              stockQuantity: {
                decrement: item.quantity,
              },
            },
          });

          console.log("[Orders API] Stock updated:", {
            productId: item.productId,
            decremented: item.quantity,
            newStock: updatedProduct.stockQuantity,
          });
        }
      } else {
        console.log(
          "[Orders API] Skipping stock decrement - payment not completed yet",
        );
      }

      // Update promo usage only if payment is completed
      if (promo && shouldDecrementStock) {
        await tx.promo.update({
          where: { id: promo.id },
          data: {
            usageCount: { increment: 1 },
          },
        });

        await tx.userPromoUsage.upsert({
          where: {
            userId_promoId: {
              userId: session.user.id,
              promoId: promo.id,
            },
          },
          create: {
            userId: session.user.id,
            promoId: promo.id,
            usedCount: 1,
          },
          update: {
            usedCount: { increment: 1 },
            lastUsed: new Date(),
          },
        });
      }

      // Link payment if payment info is provided (payment-first flow)
      if (validated.checkoutRequestId) {
        console.log("[Orders API] Linking payment to order:", {
          orderId: newOrder.id,
          checkoutRequestId: validated.checkoutRequestId,
        });

        await tx.payment.updateMany({
          where: {
            gatewayReference: validated.checkoutRequestId,
            userId: session.user.id,
          },
          data: {
            orderId: newOrder.id,
          },
        });
      }

      // Clear user's cart only if payment is completed
      if (shouldDecrementStock) {
        const cart = await tx.cart.findFirst({
          where: { userId: session.user.id },
        });
        if (cart) {
          await tx.cartItem.deleteMany({
            where: { cartId: cart.id },
          });
        }
      }

      return newOrder;
    });

    return NextResponse.json(
      {
        message: "Order created successfully",
        data: order,
        shippingMethod:
          validated.shippingMethod ||
          (validated.shippingAddressId ? "home-delivery" : "pickup-station"),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 },
      );
    }

    // Check if it's a stock availability error
    if (
      error instanceof Error &&
      error.message.includes("Insufficient stock")
    ) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }, // Conflict status code
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create order",
      },
      { status: 500 },
    );
  }
}

// GET /api/orders - Get all orders based on user role
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const storeId = searchParams.get("storeId");
    const userId = searchParams.get("userId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build where clause based on role and filters
    let where: any = {};

    if (session.user.role === UserRole.USER) {
      // Users can only see their own orders
      where.userId = session.user.id;
    } else if (session.user.role === UserRole.SELLER) {
      // Sellers can see orders containing their products
      const sellerStores = await prisma.store.findMany({
        where: { userId: session.user.id },
        select: { id: true },
      });
      const sellerStoreIds = sellerStores.map((s) => s.id);

      if (storeId && sellerStoreIds.includes(storeId)) {
        where.orderItems = {
          some: {
            product: {
              storeId: storeId,
            },
          },
        };
      } else {
        where.orderItems = {
          some: {
            product: {
              storeId: { in: sellerStoreIds },
            },
          },
        };
      }
    } else if (
      session.user.role === UserRole.ADMIN ||
      session.user.role === UserRole.MODERATOR
    ) {
      // Admin and Moderator can see all orders with optional filters
      if (userId) {
        where.userId = userId;
      }
      if (storeId) {
        where.orderItems = {
          some: {
            product: {
              storeId: storeId,
            },
          },
        };
      }
    }

    // Add status filter if provided
    if (status) {
      where.orderStatus = status as OrderStatus;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              firstName: true,
              lastName: true,
            },
          },
          shippingAddress: true,
          promo: {
            select: {
              id: true,
              promoCode: true,
              promoName: true,
              discountValue: true,
            },
          },
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  productName: true,
                  price: true,
                  storeId: true,
                  store: {
                    select: {
                      id: true,
                      storeName: true,
                    },
                  },
                  images: {
                    where: { isCover: true },
                    take: 1,
                  },
                },
              },
            },
          },
          payments: {
            select: {
              id: true,
              amount: true,
              paymentStatus: true,
              paymentMethod: true,
              createdAt: true,
            },
          },
          shipment: {
            select: {
              id: true,
              shipmentId: true,
              trackingNumber: true,
              carrier: true,
              carrierName: true,
              status: true,
              estimatedDelivery: true,
              actualDelivery: true,
              shippedAt: true,
              createdAt: true,
            },
          },
          _count: {
            select: {
              orderItems: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);
    return NextResponse.json({
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}
