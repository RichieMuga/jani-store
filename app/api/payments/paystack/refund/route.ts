import { NextRequest, NextResponse } from 'next/server'
import { PaystackService } from '@/lib/backend/paystack'
import { requireAuth } from '@/lib/backend/auth-middleware'
import { prisma } from '@/lib/backend/prisma'
import { z } from 'zod'

const refundSchema = z.object({
  reference: z.string().min(1, "Reference is required"),
  amount: z.number().optional(),
  reason: z.string().optional(),
})

export async function POST(request: NextRequest) {
  const session = await requireAuth(request)
  if (session instanceof NextResponse) return session

  try {
    const body = await request.json()
    const validated = refundSchema.parse(body)

    const { reference, amount, reason } = validated

    // Check if user is admin or moderator
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    })

    const allowedRoles = ['ADMIN', 'MODERATOR']
    if (!user || !allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { error: 'Only admins and moderators can process refunds' },
        { status: 403 }
      )
    }

    // Process refund
    const paystack = new PaystackService()
    const result = await paystack.refundTransaction(reference, amount)

    return NextResponse.json({
      success: true,
      message: 'Refund processed successfully',
      data: result,
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.message },
        { status: 400 }
      )
    }

    console.error('Refund error:', error)
    return NextResponse.json(
      {
        error: 'Refund processing failed',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
