import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return NextResponse.json(
      { error: 'Razorpay verification is not configured.' },
      { status: 503 }
    );
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = (await request.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing Razorpay verification parameters.' },
        { status: 400 }
      );
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'utf8');
    const receivedBuf = Buffer.from(razorpay_signature, 'utf8');

    if (
      expectedBuf.length !== receivedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, receivedBuf)
    ) {
      return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: paymentRow, error: payErr } = await supabase
      .from('payments')
      .update({
        provider_payment_id: razorpay_payment_id,
        provider_signature: razorpay_signature,
        status: 'successful',
        verified_at: new Date().toISOString(),
      })
      .eq('provider_order_id', razorpay_order_id)
      .select('registration_id')
      .single();

    if (payErr || !paymentRow) {
      return NextResponse.json({ error: 'Order record not found.' }, { status: 404 });
    }

    await Promise.all([
      supabase
        .from('registrations')
        .update({ payment_status: 'successful', status: 'confirmed' })
        .eq('id', paymentRow.registration_id),
      supabase
        .from('tickets')
        .update({ is_valid: true })
        .eq('registration_id', paymentRow.registration_id),
    ]);

    return NextResponse.json({ verified: true });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    return NextResponse.json({ error: 'Verification error.' }, { status: 500 });
  }
}
