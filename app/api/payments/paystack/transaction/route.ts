import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/backend/paystack'

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const transactionId = searchParams.get('id')

    if (!transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      )
    }

    // Get transaction details
    const paystack = new PaystackService()
    const transaction = await paystack.getTransaction(transactionId)

    return NextResponse.json({
      success: true,
      transaction,
    })
  } catch (error: any) {
    console.error('Transaction fetch error:', error)
    return NextResponse.json(
      {
        error: 'Failed to get transaction details',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
