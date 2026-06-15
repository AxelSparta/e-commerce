import { client } from '@/lib/mercadopago'
import { Payment } from 'mercadopago'
import { orderService } from '@/services/order.service'
import { NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'node:crypto'

export async function POST(req: Request) {
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET

  if (!webhookSecret) {
    throw new Error(
      'Please add MERCADOPAGO_WEBHOOK_SECRET from .env to validate webhook requests',
    )
  }

  const signature = req.headers.get('x-signature')
  const requestId = req.headers.get('x-request-id')

  if (!signature || !requestId) {
    return new NextResponse('Missing webhook headers', { status: 400 })
  }

  const body = await req.text()
  const { searchParams } = new URL(req.url)
  const payload = JSON.parse(body)

  const dataIdFromParams = searchParams.get('data.id') || searchParams.get('id')
  const dataIdFromBody = payload.data?.id
  const dataId = dataIdFromParams || dataIdFromBody

  if (!dataId) {
    return new NextResponse('Missing data.id', { status: 400 })
  }

  const parts = signature.split(',')
  let ts: string | undefined
  let hash: string | undefined

  parts.forEach((part) => {
    const [key, value] = part.split('=')
    if (key && value) {
      const trimmedKey = key.trim()
      const trimmedValue = value.trim()
      if (trimmedKey === 'ts') {
        ts = trimmedValue
      } else if (trimmedKey === 'v1') {
        hash = trimmedValue
      }
    }
  })

  if (!ts || !hash) {
    return new NextResponse('Invalid signature format', { status: 401 })
  }

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`

  const expectedSignature = createHmac('sha256', webhookSecret)
    .update(manifest)
    .digest('hex')

  const isValid = timingSafeEqual(
    Buffer.from(hash),
    Buffer.from(expectedSignature),
  )

  console.log(isValid)

  if (!isValid) {
    console.error('Mercado Pago webhook signature verification failed')
    return new NextResponse('Invalid signature', { status: 401 })
  }

  const topic = searchParams.get('topic') || payload.type

  if (topic === 'payment' && dataId) {
    try {
      const payment = new Payment(client)
      const data = await payment.get({ id: Number(dataId) })

      if (data.status === 'approved') {
        const orderId = data.metadata?.order_id
        if (orderId) {
          await orderService.confirmPayment(orderId, dataId)
        }
      }
    } catch (error) {
      console.error('Error processing Mercado Pago webhook:', error)
      return new NextResponse('Internal Server Error', { status: 500 })
    }
  }

  return new NextResponse(null, { status: 200 })
}
