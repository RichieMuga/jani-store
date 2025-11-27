import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/backend/prisma'
import { requireAuth } from '@/lib/backend/auth-middleware'

export async function GET(request: NextRequest) {
  const session = await requireAuth(request)
  if (session instanceof NextResponse) return session

  try {
    const { searchParams } = new URL(request.url)
    const paymentId = searchParams.get('paymentId')
    const reference = searchParams.get('reference')

    if (!paymentId && !reference) {
      return NextResponse.json(
        { error: 'Payment ID or reference required' },
        { status: 400 }
      )
    }

    // Find payment
    const payment = await prisma.payment.findFirst({
      where: paymentId
        ? { paymentId: paymentId }
        : {
            paystackDetails: {
              paystackReference: reference!,
            },
          },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        order: {
          select: {
            id: true,
            orderStatus: true,
            totalPrice: true,
            orderItems: {
              include: {
                product: {
                  select: {
                    id: true,
                    productName: true,
                    price: true,
                  },
                },
              },
            },
          },
        },
        paystackDetails: true,
      },
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // Verify payment belongs to authenticated user
    if (payment.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      payment,
    })
  } catch (error: any) {
    console.error('Status check error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
