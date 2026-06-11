import { NextRequest, NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { buildReservationsXlsx } from '@/lib/export';
import type { Reservation } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Verify admin role
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { reservationIds, locale = 'fa' } = body;

    // Fetch reservations using service role (bypasses RLS)
    const serviceClient = createServiceClient();
    let query = serviceClient
      .from('reservations')
      .select('*, profiles(*), providers(*, profiles(*)), payments(*)');

    if (reservationIds?.length) {
      query = query.in('id', reservationIds);
    }

    const { data: reservations, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Export query error:', error);
      return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
    }

    // Build xlsx
    const buffer = await buildReservationsXlsx(
      (reservations ?? []) as Reservation[],
      locale,
    );

    const filename = `nobat-yar-${new Date().toISOString().slice(0,10)}.xlsx`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Export error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
