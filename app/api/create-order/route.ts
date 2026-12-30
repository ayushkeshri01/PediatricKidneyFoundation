import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

type CreateOrderBody = {
  amount?: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
};

export async function POST(request: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: 'Razorpay credentials are not configured.' },
      { status: 401 }
    );
  }

  let body: CreateOrderBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount < 100) {
    return NextResponse.json(
      { error: 'Amount must be an integer of at least 100 paise (INR 1).' },
      { status: 400 }
    );
  }

  const currency = (body.currency || 'INR').toUpperCase();
  const receipt = (body.receipt || `pkf_rcpt_${Date.now()}`).slice(0, 40);

  try {
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt,
      notes: body.notes
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (err: unknown) {
    const errorObj = err as { statusCode?: number; error?: { description?: string } };
    if (errorObj?.statusCode === 401) {
      return NextResponse.json(
        { error: 'Razorpay authentication failed.' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        error:
          errorObj?.error?.description ||
          'Failed to create Razorpay order. Please try again.'
      },
      { status: 500 }
    );
  }
}
