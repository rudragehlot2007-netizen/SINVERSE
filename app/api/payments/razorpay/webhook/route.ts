import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret not configured.' }, { status: 503 });
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature') ?? '';

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'utf8');
    const receivedBuf = Buffer.from(signature, 'utf8');

    if (
      expectedBuf.length !== receivedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, receivedBuf)
    ) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload?.event as string | undefined;
    const paymentEntity = payload?.payload?.payment?.entity;

    if (!paymentEntity?.order_id) {
      return NextResponse.json({ received: true });
    }

    const supabase = createAdminClient();

    if (eventType === 'payment.captured') {
      const { data: paymentRow } = await supabase
        .from('payments')
        .update({
          provider_payment_id: paymentEntity.id,
          status: 'successful',
          verified_at: new Date().toISOString(),
          raw_payload: payload,
        })
        .eq('provider_order_id', paymentEntity.order_id)
        .select('registration_id')
        .maybeSingle();

      if (paymentRow) {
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
      }
    } else if (eventType === 'payment.failed') {
      const { data: paymentRow } = await supabase
        .from('payments')
        .update({
          status: 'failed',
          raw_payload: payload,
        })
        .eq('provider_order_id', paymentEntity.order_id)
        .select('registration_id')
        .maybeSingle();

      if (paymentRow) {
        await supabase
          .from('registrations')
          .update({ payment_status: 'failed' })
          .eq('id', paymentRow.registration_id);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
