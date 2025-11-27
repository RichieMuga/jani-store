import axios, { AxiosError } from 'axios'
import { prisma } from '@/lib/backend/prisma'
import { PaymentStatus, PaymentMethod, PaymentGateway } from '@prisma/client'

interface PaystackErrorResponse {
  status: boolean
  message: string
  data?: unknown
}

interface PaystackInitializeResponse {
  status: boolean
  message: string
  data: {
    authorization_url: string
    access_code: string
    reference: string
  }
}

interface PaystackVerifyResponse {
  status: boolean
  message: string
  data: {
    id: number
    domain: string
    status: string
    reference: string
    amount: number
    message: string | null
    gateway_response: string
    paid_at: string
    created_at: string
    channel: string
    currency: string
    ip_address: string
    metadata: {
      orderId?: string
      userId?: string
      custom_fields?: Array<{
        display_name: string
        variable_name: string
        value: string
      }>
    }
    customer: {
      id: number
      first_name: string | null
      last_name: string | null
      email: string
      customer_code: string
      phone: string | null
      metadata: unknown
      risk_action: string
    }
    authorization: {
      authorization_code: string
      bin: string
      last4: string
      exp_month: string
      exp_year: string
      channel: string
      card_type: string
      bank: string
      country_code: string
      brand: string
      reusable: boolean
      signature: string
      account_name: string | null
    }
    fees: number
  }
}

export class PaystackService {
  private secretKey: string
  private baseUrl: string

  constructor() {
    this.secretKey = process.env.PAYSTACK_SECRET_KEY || ''
    this.baseUrl = 'https://api.paystack.co'

    if (!this.secretKey) {
      throw new Error('Paystack secret key not configured')
    }
  }

  /**
   * Initialize payment transaction
   */
  async initializePayment(
    userId: string,
    orderId: string,
    email: string,
    amount: number,
    currency: string = 'KES',
    channels: string[] = ['card']
  ) {
    try {
      // Create payment record first
      const payment = await prisma.payment.create({
        data: {
          userId,
          orderId,
          amount,
          currency,
          paymentMethod: channels.includes('card') ? PaymentMethod.CREDIT_CARD : PaymentMethod.PAYSTACK,
          paymentGateway: PaymentGateway.PAYSTACK,
          paymentStatus: PaymentStatus.PENDING,
          description: `Payment for Order #${orderId.slice(-8)}`,
        },
      })

      const callbackUrl = process.env.PAYSTACK_CALLBACK_URL || 
        `${process.env.NEXT_PUBLIC_BASE_URL}/payment/callback`

      // Initialize payment with Paystack
      const response = await axios.post<PaystackInitializeResponse>(
        `${this.baseUrl}/transaction/initialize`,
        {
          email,
          amount: Math.round(amount * 100), // Convert to kobo/cents
          currency,
          reference: payment.paymentId, // Use our payment ID as reference
          channels,
          metadata: {
            orderId,
            userId,
            paymentId: payment.id,
            custom_fields: [
              {
                display_name: 'Order ID',
                variable_name: 'order_id',
                value: orderId,
              },
              {
                display_name: 'Payment ID',
                variable_name: 'payment_id',
                value: payment.paymentId,
              },
            ],
          },
          callback_url: callbackUrl,
        },
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json',
          },
        }
      )

      // Create Paystack payment details
      await prisma.paystackPayment.create({
        data: {
          paymentId: payment.id,
          paystackReference: response.data.data.reference,
          accessCode: response.data.data.access_code,
          authorizationUrl: response.data.data.authorization_url,
        },
      })

      // Update payment with gateway reference
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          gatewayReference: response.data.data.reference,
          paymentStatus: PaymentStatus.PROCESSING,
        },
      })

      return {
        success: true,
        paymentId: payment.id,
        paymentIdPublic: payment.paymentId,
        authorizationUrl: response.data.data.authorization_url,
        accessCode: response.data.data.access_code,
        reference: response.data.data.reference,
      }
    } catch (error) {
      const axiosError = error as AxiosError<PaystackErrorResponse>
      console.error(
        'Paystack initialization error:',
        axiosError.response?.data || axiosError.message
      )
      throw new Error(
        axiosError.response?.data?.message || 'Failed to initialize payment'
      )
    }
  }

  /**
   * Verify payment transaction
   */
  async verifyPayment(reference: string) {
    try {
      const response = await axios.get<PaystackVerifyResponse>(
        `${this.baseUrl}/transaction/verify/${reference}`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
          },
        }
      )

      const { data } = response.data

      // Find the payment record
      const paystackPayment = await prisma.paystackPayment.findUnique({
        where: { paystackReference: reference },
        include: { payment: true },
      })

      if (!paystackPayment) {
        throw new Error('Payment not found')
      }

      const isSuccess = data.status === 'success'
      const paidAt = data.paid_at ? new Date(data.paid_at) : new Date()

      // Update Paystack payment details
      await prisma.paystackPayment.update({
        where: { id: paystackPayment.id },
        data: {
          transactionId: data.id.toString(),
          paidAt: isSuccess ? paidAt : null,
          channel: data.channel,
          cardType: data.authorization?.card_type,
          cardLast4: data.authorization?.last4,
          cardBin: data.authorization?.bin,
          cardBank: data.authorization?.bank,
          cardCountry: data.authorization?.country_code,
          authorizationCode: data.authorization?.authorization_code,
          reusable: data.authorization?.reusable || false,
          fees: data.fees ? data.fees / 100 : null,
          feesBreakdown: data as any,
          ipAddress: data.ip_address,
        },
      })

      // Update payment status
      await prisma.payment.update({
        where: { id: paystackPayment.paymentId },
        data: {
          paymentStatus: isSuccess ? PaymentStatus.COMPLETED : PaymentStatus.FAILED,
          gatewayTransactionId: data.id.toString(),
          completedAt: isSuccess ? paidAt : null,
          metadata: JSON.parse(JSON.stringify({
            paystackVerification: {
              id: data.id,
              domain: data.domain,
              status: data.status,
              reference: data.reference,
              amount: data.amount,
              gateway_response: data.gateway_response,
              paid_at: data.paid_at,
              created_at: data.created_at,
              channel: data.channel,
              currency: data.currency,
              customer: {
                email: data.customer.email,
                customer_code: data.customer.customer_code,
                first_name: data.customer.first_name,
                last_name: data.customer.last_name,
                phone: data.customer.phone,
              },
              authorization: {
                authorization_code: data.authorization.authorization_code,
                bin: data.authorization.bin,
                last4: data.authorization.last4,
                card_type: data.authorization.card_type,
                bank: data.authorization.bank,
                country_code: data.authorization.country_code,
                brand: data.authorization.brand,
              },
              fees: data.fees,
            },
          })),
        },
      })

      // Update order status if payment successful
      if (isSuccess && paystackPayment.payment.orderId) {
        await prisma.order.update({
          where: { id: paystackPayment.payment.orderId },
          data: {
            orderStatus: 'PAID',
            paidAt: paidAt,
          },
        })
      }

      return {
        success: isSuccess,
        status: data.status,
        reference: data.reference,
        amount: data.amount / 100,
        currency: data.currency,
        paidAt: data.paid_at,
        customer: data.customer,
        authorization: data.authorization,
        fees: data.fees ? data.fees / 100 : 0,
      }
    } catch (error) {
      const axiosError = error as AxiosError<PaystackErrorResponse>
      console.error(
        'Paystack verification error:',
        axiosError.response?.data || axiosError.message
      )
      throw new Error(
        axiosError.response?.data?.message || 'Failed to verify payment'
      )
    }
  }

  /**
   * Handle Paystack webhook
   */
  async handleWebhook(event: any) {
    try {
      const { event: eventType, data } = event

      if (eventType === 'charge.success') {
        const reference = data.reference

        // Verify the payment
        await this.verifyPayment(reference)

        return {
          success: true,
          message: 'Webhook processed successfully',
        }
      }

      return {
        success: true,
        message: 'Event acknowledged',
      }
    } catch (error: any) {
      console.error('Webhook handling error:', error)
      throw error
    }
  }

  /**
   * Get transaction details
   */
  async getTransaction(transactionId: string) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/transaction/${transactionId}`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
          },
        }
      )

      return response.data.data
    } catch (error) {
      const axiosError = error as AxiosError<PaystackErrorResponse>
      console.error('Get transaction error:', axiosError.response?.data || axiosError.message)
      throw new Error('Failed to get transaction details')
    }
  }

  /**
   * Refund transaction
   */
  async refundTransaction(reference: string, amount?: number) {
    try {
      const payload: any = { transaction: reference }
      if (amount) {
        payload.amount = Math.round(amount * 100) // Convert to kobo
      }

      const response = await axios.post(
        `${this.baseUrl}/refund`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json',
          },
        }
      )

      // Update payment status
      const paystackPayment = await prisma.paystackPayment.findUnique({
        where: { paystackReference: reference },
        include: { payment: true },
      })

      if (paystackPayment) {
        await prisma.payment.update({
          where: { id: paystackPayment.paymentId },
          data: {
            paymentStatus: PaymentStatus.REFUNDED,
          },
        })

        // Create refund record
        await prisma.refund.create({
          data: {
            paymentId: paystackPayment.paymentId,
            refundAmount: amount || paystackPayment.payment.amount,
            refundStatus: PaymentStatus.COMPLETED,
            gatewayRefundId: response.data.data.id?.toString(),
            refundDate: new Date(),
          },
        })
      }

      return response.data.data
    } catch (error) {
      const axiosError = error as AxiosError<PaystackErrorResponse>
      console.error('Refund error:', axiosError.response?.data || axiosError.message)
      throw new Error('Failed to process refund')
    }
  }
}
