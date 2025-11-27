import { NextRequest, NextResponse } from 'next/server'
import { MpesaService } from '@/lib/backend/mpesa'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    
    console.log('M-Pesa Callback Received:', JSON.stringify(data, null, 2))

    // Initialize M-Pesa service and handle callback
    const mpesa = new MpesaService()
    const result = await mpesa.handleCallback(data)

    if (result.success) {
      console.log('✅ Payment successful:', result.mpesaReceiptNumber)
    } else {
      console.log('❌ Payment failed:', result.message)
    }

    // Always return success to M-Pesa to avoid retries
    return NextResponse.json({ 
      ResultCode: 0,
      ResultDesc: 'Accepted'
    })
  } catch (error: any) {
    console.error('Callback Processing Error:', error)
    
    // Still return success to M-Pesa even on error
    return NextResponse.json({ 
      ResultCode: 0,
      ResultDesc: 'Accepted'
    })
  }
}
