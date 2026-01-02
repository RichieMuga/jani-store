import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/backend/prisma'
import { MpesaService } from '@/lib/backend/mpesa'
// import { requireAuth } from '@/lib/backend/auth-middleware'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  // const session = await requireAuth(request)
  // if (session instanceof NextResponse) return session

  try {
    const { searchParams } = new URL(request.url)
    const paymentId = searchParams.get('paymentId')
    const checkoutRequestId = searchParams.get('checkoutRequestId')
    const queryMpesa = searchParams.get('query') === 'true'

    if (!paymentId && !checkoutRequestId) {
      return NextResponse.json(
        { error: 'Payment ID or Checkout Request ID required' },
        { status: 400 }
      )
    }

    // Find payment
    const payment = await prisma.payment.findFirst({
      where: paymentId 
        ? { paymentId: paymentId }
        : { 
            mpesaDetails: {
              checkoutRequestId: checkoutRequestId!
            }
          },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          }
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
                  }
                }
              }
            }
          }
        },
        mpesaDetails: true,
      }
    })

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    // Verify payment belongs to authenticated user
    // if (payment.userId !== session.user.id) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    // }

    // If query parameter is true, query M-Pesa for latest status
    let mpesaStatus = null
    if (queryMpesa && payment.mpesaDetails?.checkoutRequestId) {
      try {
        const mpesa = new MpesaService()
        mpesaStatus = await mpesa.queryPaymentStatus(
          payment.mpesaDetails.checkoutRequestId
        )
        
        // Update payment if status changed
        if (mpesaStatus.ResultCode !== undefined) {
          const isSuccess = mpesaStatus.ResultCode === '0'
          
          await prisma.payment.update({
            where: { id: payment.id },
            data: {
              paymentStatus: isSuccess ? 'COMPLETED' : 'FAILED',
              completedAt: isSuccess ? new Date() : null,
            }
          })

          // Update M-Pesa details
          if (payment.mpesaDetails) {
            await prisma.mpesaPayment.update({
              where: { id: payment.mpesaDetails.id },
              data: {
                resultCode: parseInt(mpesaStatus.ResultCode),
                resultDesc: mpesaStatus.ResultDesc,
              }
            })
          }

          // Update order status if payment successful
          if (isSuccess && payment.orderId) {
            await prisma.order.update({
              where: { id: payment.orderId },
              data: {
                orderStatus: 'PAID',
                paidAt: new Date(),
              }
            })
          }
        }
      } catch (error: any) {
        console.error('M-Pesa query error:', error)
        mpesaStatus = { error: error.message }
      }
    }

    return NextResponse.json({ 
      success: true,
      payment,
      mpesaStatus,
    })
  } catch (error: any) {
    console.error('Status check error:', error)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
