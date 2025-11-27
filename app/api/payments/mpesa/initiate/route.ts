import { NextRequest, NextResponse } from 'next/server'
import { MpesaService } from '@/lib/backend/mpesa'
import { prisma } from '@/lib/backend/prisma'

export async function POST(req: NextRequest) {
  try {
    const { userId, orderId, phoneNumber, amount, description } = await req.json()

    // Validate input
    if (!phoneNumber || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields: phoneNumber, amount' },
        { status: 400 }
      )
    }

    if (!userId || !orderId) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, orderId' },
        { status: 400 }
      )
    }

    // Validate amount
    if (amount < 1) {
      return NextResponse.json(
        { error: 'Amount must be at least 1 KES' },
        { status: 400 }
      )
    }

    // Verify user and order exist
    const [user, order] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.order.findUnique({ 
        where: { id: orderId },
        include: {
          orderItems: {
            include: {
              product: true
            }
          }
        }
      })
    ])

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Verify order belongs to user
    if (order.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Verify order amount matches
    if (parseFloat(order.totalPrice.toString()) !== amount) {
      return NextResponse.json(
        { error: 'Amount mismatch with order total' },
        { status: 400 }
      )
    }

    // Initialize M-Pesa service and initiate payment
    const mpesa = new MpesaService()
    
    const result = await mpesa.initiatePayment(
      userId,
      orderId,
      phoneNumber,
      amount,
      description || `Payment for Order #${order.id.slice(-8)}`
    )

    return NextResponse.json({
      success: true,
      message: result.customerMessage || 'Payment request sent to your phone',
      paymentId: result.paymentId,
      paymentIdPublic: result.paymentIdPublic,
      checkoutRequestId: result.checkoutRequestId,
      merchantRequestId: result.merchantRequestId,
    })
  } catch (error: any) {
    console.error('Payment Initiation Error:', error)
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Failed to initiate payment' 
      },
      { status: 500 }
    )
  }
}
