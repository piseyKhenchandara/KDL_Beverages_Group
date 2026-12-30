/**
 * Mock Payment Webhook Handler
 *
 * Simulates what a real bank/QR payment webhook (ABA PayWay, Bakong, Wing)
 * would call when money lands in KDL's account.
 *
 * STRUCTURE: This function is designed to be a drop-in replacement for a real
 * webhook handler. It accepts the same shape a real bank API would send:
 *   - order_id: the order this payment is for
 *   - amount: how much was paid
 *   - reference_number: unique transaction reference from the bank
 *
 * In production, you'd replace the manual "Simulate" button trigger with:
 *   POST /api/webhooks/payment-received
 *   { order_id, amount, reference_number, bank_code, timestamp }
 * and this function would be the handler body.
 */

export interface PaymentWebhookPayload {
  order_id: string | number
  amount: number
  reference_number: string
  bank_code?: string
  timestamp?: string
}

export interface PaymentWebhookResult {
  success: boolean
  payment_id: string | null
  order_id: string | number
  amount: number
  status: 'paid' | 'partial' | 'failed'
  message: string
}

export function createMockWebhookPayload(
  orderId: string | number,
  amount: number
): PaymentWebhookPayload {
  return {
    order_id: orderId,
    amount,
    reference_number: `TXN-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    bank_code: 'ABA',
    timestamp: new Date().toISOString(),
  }
}

export function processPaymentWebhook(
  payload: PaymentWebhookPayload
): PaymentWebhookResult {
  // Validate payload
  if (!payload.order_id || !payload.amount || payload.amount <= 0) {
    return {
      success: false,
      payment_id: null,
      order_id: payload.order_id,
      amount: payload.amount,
      status: 'failed',
      message: 'Invalid payload: order_id and positive amount required',
    }
  }

  return {
    success: true,
    payment_id: `PAY-${Date.now().toString(36).toUpperCase()}`,
    order_id: payload.order_id,
    amount: payload.amount,
    status: 'paid',
    message: `Payment of $${payload.amount.toFixed(2)} confirmed for order ${payload.order_id} via ${payload.bank_code || 'bank transfer'}. Reference: ${payload.reference_number}`,
  }
}
