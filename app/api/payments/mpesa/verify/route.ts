import { NextRequest, NextResponse } from 'next/server'
import { MpesaService } from '@/lib/backend/mpesa'
import { requireAuth } from '@/lib/backend/auth-middleware'
import { prisma } from '@/lib/backend/prisma'

export async function POST(req: NextRequest) {
  const session = await requireAuth(req)
  if (session instanceof NextResponse) return session

  try {
    const { paymentId } = await req.json()

    if (!paymentId) {
      return NextResponse.json(
        { error: 'Payment ID required' },
        { status: 400 }
      )
    }

    // Verify payment belongs to user
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      select: { userId: true }
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    if (payment.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const mpesa = new MpesaService()
    const result = await mpesa.verifyPayment(paymentId)

    return NextResponse.json({
      success: true,
      ...result,
    })
  } catch (error: any) {
    console.error('Verification error:', error)
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Failed to verify payment' 
      },
      { status: 500 }
    )
  }
}

