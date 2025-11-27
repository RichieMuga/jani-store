import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/backend/paystack'
import { prisma } from '@/lib/backend/prisma'
import { requireAuth } from '@/lib/backend/auth-middleware'
import { z } from 'zod'

const initializePaystackSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  email: z.string().email("Valid email is required"),
  amount: z.number().min(1, "Amount must be at least 1"),
  currency: z.string().default('KES'),
  channels: z.array(z.string()).default(['card']),
})

export async function POST(request: NextRequest) {
  const session = await requireAuth(request)
  if (session instanceof NextResponse) return session

  try {
    const body = await request.json()
    const validated = initializePaystackSchema.parse(body)

    const { orderId, email, amount, currency, channels } = validated

    // Verify order exists and belongs to user
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Verify order belongs to authenticated user
    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Verify order amount matches
    if (parseFloat(order.totalPrice.toString()) !== amount) {
      return NextResponse.json(
        { error: 'Amount mismatch with order total' },
        { status: 400 }
      )
    }

    // Initialize payment
    const paystack = new PaystackService()
    const result = await paystack.initializePayment(
      session.user.id,
      orderId,
      email,
      amount,
      currency,
      channels
    )

    return NextResponse.json({
      result,
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.message },
        { status: 400 }
      )
    }

    console.error('Paystack initialization error:', error)
    return NextResponse.json(
      {
        error: 'Payment initialization failed',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
