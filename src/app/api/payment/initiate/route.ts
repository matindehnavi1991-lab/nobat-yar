import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { initiatePayment } from '@/lib/payment/zarinpal';
import { BOOKING_AMOUNT } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reservationId, amount = BOOKING_AMOUNT, locale = 'fa' } = body;

    if (!reservationId) {
      return NextResponse.json({ error: 'reservationId required' }, { status: 400 });
    }

    const supabase = createServiceClient();

    // Verify the reservation exists
    const { data: reservation, error: resErr } = await supabase
      .from('reservations')
      .select('id, customer_id, provider_id, service_type, jalali_date, start_time')
      .eq('id', reservationId)
      .single();

    if (resErr || !reservation) {
      return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
    }

    // Build callback URL
    const appUrl   = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const callback = `${appUrl}/api/payment/callback?reservation=${reservationId}&locale=${locale}`;

    const description = locale === 'fa'
      ? `پرداخت رزرو نوبت — ${reservation.jalali_date} ساعت ${reservation.start_time}`
      : `NobatYar booking payment — ${reservation.jalali_date} at ${reservation.start_time}`;

    // Initiate payment with Zarinpal (falls back to local simulation)
    const { authority, redirect_url } = await initiatePayment(
      amount,
      description,
      callback,
      locale,
    );

    // Create payment record
    const { data: payment, error: payErr } = await supabase
      .from('payments')
      .insert({
        reservation_id: reservationId,
        amount,
        gateway:   'zarinpal',
        authority,
        status:    'pending',
      })
      .select()
      .single();

    if (payErr) {
      console.error('Payment insert error:', payErr);
      return NextResponse.json({ error: 'Failed to create payment record' }, { status: 500 });
    }

    // Link payment to reservation
    await supabase
      .from('reservations')
      .update({ payment_id: payment.id })
      .eq('id', reservationId);

    return NextResponse.json({ authority, redirect_url, payment_id: payment.id });
  } catch (err) {
    console.error('Payment initiate error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
