import { NextRequest, NextResponse } from 'next/server'
import { MpesaService } from '@/lib/backend/mpesa'

export async function POST(req: NextRequest) {
  try {
    const { paymentId } = await req.json()

    if (!paymentId) {
      return NextResponse.json(
        { error: 'Payment ID required' },
        { status: 400 }
      )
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
