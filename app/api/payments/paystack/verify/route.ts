import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/backend/paystack'

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const reference = searchParams.get('reference')

    if (!reference) {
      return NextResponse.json(
        { error: 'Reference is required' },
        { status: 400 }
      )
    }

    // Verify payment
    const paystack = new PaystackService()
    const result = await paystack.verifyPayment(reference)

    return NextResponse.json({
      result,
    })
  } catch (error: any) {
    console.error('Paystack verification error:', error)
    return NextResponse.json(
      {
        error: 'Payment verification failed',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
