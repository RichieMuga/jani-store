import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/backend/prisma'
import { MpesaService } from '@/lib/backend/mpesa'
import { requireAuth } from '@/lib/backend/auth-middleware'

export const dynamic = 'force-dynamic'

// Simple in-memory cache to prevent hitting M-Pesa API too frequently
const queryCache = new Map<string, { timestamp: number; data: any }>()
const CACHE_DURATION = 10000 // 10 seconds cache

export async function GET(request: NextRequest) {
  const session = await requireAuth(request)
  if (session instanceof NextResponse) return session

  try {
    const { searchParams } = new URL(request.url)
    const paymentId = searchParams.get('paymentId')
    const checkoutRequestId = searchParams.get('checkoutRequestId')
    const queryMpesa = searchParams.get('query') === 'true'

    console.log('[Check-Status] Request:', { paymentId, checkoutRequestId, queryMpesa })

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
      console.log('[Check-Status] Payment not found')
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    // Verify payment belongs to authenticated user
    if (payment.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    console.log('[Check-Status] Payment found:', {
      id: payment.id,
      status: payment.paymentStatus,
      checkoutRequestId: payment.mpesaDetails?.checkoutRequestId
    })

    // If query parameter is true, query M-Pesa (with rate limiting)
    let mpesaStatus = null
    if (queryMpesa && payment.mpesaDetails?.checkoutRequestId) {
      const cacheKey = payment.mpesaDetails.checkoutRequestId
      const now = Date.now()
      
      // Check cache first
      const cached = queryCache.get(cacheKey)
      if (cached && (now - cached.timestamp) < CACHE_DURATION) {
        console.log('[Check-Status] Using cached M-Pesa status')
        mpesaStatus = cached.data
      } else {
        try {
          console.log('[Check-Status] Querying M-Pesa API...')
          const mpesa = new MpesaService()
          mpesaStatus = await mpesa.queryPaymentStatus(
            payment.mpesaDetails.checkoutRequestId
          )
          
          // Cache the result
          queryCache.set(cacheKey, { timestamp: now, data: mpesaStatus })
          
          // Clean old cache entries (keep max 100)
          if (queryCache.size > 100) {
            const oldestKey = queryCache.keys().next().value
            queryCache.delete(oldestKey)
          }
          
          console.log('[Check-Status] M-Pesa result:', mpesaStatus.ResultCode)
          
          // Update payment if status changed
          if (mpesaStatus.ResultCode !== undefined) {
            const resultCode = mpesaStatus.ResultCode.toString()
            const isSuccess = resultCode === '0'
            
            if (isSuccess) {
              console.log('[Check-Status] Payment successful - updating to COMPLETED')
              
              // Update payment
              await prisma.payment.update({
                where: { id: payment.id },
                data: { 
                  paymentStatus: 'COMPLETED',
                  completedAt: new Date()
                }
              })
              
              // Update M-Pesa details
              if (payment.mpesaDetails) {
                await prisma.mpesaPayment.update({
                  where: { id: payment.mpesaDetails.id },
                  data: {
                    resultCode: parseInt(resultCode),
                    resultDesc: mpesaStatus.ResultDesc,
                  }
                })
              }
              
              // Update order to PAID
              if (payment.orderId) {
                console.log('[Check-Status] Updating order to PAID')
                await prisma.order.update({
                  where: { id: payment.orderId },
                  data: { 
                    orderStatus: 'PAID',
                    paidAt: new Date()
                  }
                })
              }
            } else {
              console.log('[Check-Status] Payment failed - updating to FAILED')
              
              // Update payment
              await prisma.payment.update({
                where: { id: payment.id },
                data: { 
                  paymentStatus: 'FAILED'
                }
              })
              
              // Update M-Pesa details
              if (payment.mpesaDetails) {
                await prisma.mpesaPayment.update({
                  where: { id: payment.mpesaDetails.id },
                  data: {
                    resultCode: parseInt(resultCode),
                    resultDesc: mpesaStatus.ResultDesc,
                  }
                })
              }
            }
            
            // Refresh payment data
            const updatedPayment = await prisma.payment.findUnique({
              where: { id: payment.id },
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
                  }
                },
                mpesaDetails: true,
              }
            })
            
            return NextResponse.json({ 
              success: true,
              payment: updatedPayment,
              mpesaStatus,
            })
          }
        } catch (error: any) {
          console.error('[Check-Status] M-Pesa query error:', error.message)
          
          // Don't fail the whole request, just return without M-Pesa status
          mpesaStatus = { error: 'Rate limit or query error' }
        }
      }
    }

    return NextResponse.json({ 
      success: true,
      payment,
      mpesaStatus,
    })
  } catch (error: any) {
    console.error('[Check-Status] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to check status' },
      { status: 500 }
    )
  }
}
