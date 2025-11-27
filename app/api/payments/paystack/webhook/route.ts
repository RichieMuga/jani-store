import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/backend/paystack'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-paystack-signature')

    // Verify webhook signature
    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!)
      .update(body)
      .digest('hex')

    if (hash !== signature) {
      console.error('Invalid webhook signature')
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      )
    }

    const event = JSON.parse(body)
    console.log('Paystack webhook received:', event.event)

    // Handle webhook
    const paystack = new PaystackService()
    const result = await paystack.handleWebhook(event)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Webhook processing error:', error)
    return NextResponse.json(
      {
        error: 'Webhook processing failed',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
