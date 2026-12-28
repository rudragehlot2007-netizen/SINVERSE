import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json(
      {
        configured: false,
        error:
          'Razorpay merchant credentials are not configured yet. Your registration is saved as pending payment.',
      },
      { status: 503 }
    );
  }

  try {
    const { registrationCode, email } = (await request.json()) as {
      registrationCode?: string;
      email?: string;
    };

    if (!registrationCode || !email) {
      return NextResponse.json(
        { error: 'registrationCode and email are required.' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data: reg, error } = await supabase
      .from('registrations')
      .select('id, total_amount, currency, payment_status')
      .eq('registration_code', registrationCode.trim().toUpperCase())
      .ilike('email', email.trim().toLowerCase())
      .maybeSingle();

    if (error || !reg) {
      return NextResponse.json({ error: 'Registration not found.' }, { status: 404 });
    }

    if (reg.total_amount <= 0) {
      return NextResponse.json(
        { error: 'No payable balance on this registration.' },
        { status: 400 }
      );
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: reg.total_amount * 100, // paise
        currency: reg.currency || 'INR',
        receipt: registrationCode,
      }),
    });

    const orderData = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: 'Failed to create Razorpay order.', details: orderData },
        { status: 502 }
      );
    }

    await supabase
      .from('payments')
      .update({
        provider: 'razorpay',
        provider_order_id: orderData.id,
        raw_payload: orderData,
      })
      .eq('registration_id', reg.id)
      .eq('status', 'pending');

    return NextResponse.json({
      configured: true,
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      keyId,
    });
  } catch (err) {
    console.error('Razorpay order error:', err);
    return NextResponse.json({ error: 'Failed to initialize payment.' }, { status: 500 });
  }
}
