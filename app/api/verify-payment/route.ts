import crypto from 'crypto';
import { NextResponse } from 'next/server';

type VerifyPaymentBody = {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
};

export async function POST(request: Request) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return NextResponse.json(
      { error: 'Razorpay secret key is not configured.' },
      { status: 401 }
    );
  }

  let body: VerifyPaymentBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const orderId = (body.razorpay_order_id || '').trim();
  const paymentId = (body.razorpay_payment_id || '').trim();
  const signature = (body.razorpay_signature || '').trim();

  if (!orderId || !paymentId || !signature) {
    return NextResponse.json(
      { error: 'Missing required payment verification fields.' },
      { status: 400 }
    );
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
  const receivedBuffer = Buffer.from(signature, 'utf8');

  const isMatch =
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

  if (!isMatch) {
    return NextResponse.json(
      { verified: false, error: 'Invalid payment signature.' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    verified: true,
    order_id: orderId,
    payment_id: paymentId
  });
}
