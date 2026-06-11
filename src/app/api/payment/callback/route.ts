import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { verifyPayment } from '@/lib/payment/zarinpal';
import { BOOKING_AMOUNT } from '@/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const authority    = searchParams.get('Authority') ?? searchParams.get('authority') ?? '';
  const status       = searchParams.get('Status')    ?? searchParams.get('status')    ?? '';
  const reservationId = searchParams.get('reservation') ?? '';
  const locale       = searchParams.get('locale') ?? 'fa';

  const appUrl   = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const failUrl  = `${appUrl}/${locale}/payment/simulate?failed=1`;
  const successBase = `${appUrl}/${locale}/payment/success`;

  // Payment was cancelled by user
  if (status.toUpperCase() === 'NOK') {
    const supabase = createServiceClient();
    if (reservationId) {
      // Mark reservation cancelled
      await supabase
        .from('reservations')
        .update({ status: 'cancelled' })
        .eq('id', reservationId);
      // Mark payment failed
      await supabase
        .from('payments')
        .update({ status: 'failed' })
        .eq('authority', authority);
    }
    return NextResponse.redirect(`${appUrl}/${locale}/dashboard?payment=cancelled`);
  }

  // Verify payment with Zarinpal
  const supabase = createServiceClient();

  // Get payment record
  const { data: payment } = await supabase
    .from('payments')
    .select('*')
    .eq('authority', authority)
    .single();

  const amount = payment?.amount ?? BOOKING_AMOUNT;
  const { success, ref_id } = await verifyPayment(authority, amount);

  if (!success) {
    if (payment) {
      await supabase.from('payments').update({ status: 'failed' }).eq('id', payment.id);
    }
    if (reservationId) {
      await supabase.from('reservations').update({ status: 'cancelled' }).eq('id', reservationId);
    }
    return NextResponse.redirect(`${appUrl}/${locale}/dashboard?payment=failed`);
  }

  // Payment successful — update records
  const now = new Date().toISOString();

  if (payment) {
    await supabase.from('payments').update({
      status:         'paid',
      transaction_id: ref_id,
      paid_at:        now,
    }).eq('id', payment.id);
  }

  // Reservation stays 'pending' (awaiting provider confirmation)
  // but mark it as paid by linking payment
  if (reservationId) {
    await supabase.from('reservations')
      .update({ status: 'pending' })
      .eq('id', reservationId);
  }

  const successUrl = `${successBase}?ref=${ref_id ?? authority}&reservation=${reservationId}`;
  return NextResponse.redirect(successUrl);
}

// Also handle POST callbacks (some gateways use POST)
export async function POST(request: NextRequest) {
  return GET(request);
}
