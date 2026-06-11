'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import StatusBadge from '@/components/common/StatusBadge';
import { createClient } from '@/lib/supabase/client';
import { getServiceLabel, getCityLabel, formatCurrency, SERVICE_ICONS } from '@/lib/utils';
import { jalaliDateLabel } from '@/lib/jalali';
import { CalendarDays, Clock, XCircle, User, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Reservation, ReservationStatus } from '@/types';

export default function CustomerDashboard() {
  const t      = useTranslations('dashboard');
  const ts     = useTranslations('status');
  const locale = useLocale();
  const router = useRouter();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [activeTab,    setActiveTab]    = useState<ReservationStatus | 'all'>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchReservations = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/auth/login'); return; }

    const { data } = await supabase
      .from('reservations')
      .select('*, providers(*, profiles(*)), payments(*)')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false });

    setReservations((data ?? []) as Reservation[]);
    setLoading(false);
  };

  useEffect(() => { fetchReservations(); }, []);

  const handleCancel = async (reservationId: string) => {
    if (!confirm(locale === 'fa' ? 'آیا مطمئن هستید؟' : 'Are you sure?')) return;
    setCancellingId(reservationId);
    const supabase = createClient();
    const { error } = await supabase
      .from('reservations')
      .update({ status: 'cancelled' })
      .eq('id', reservationId)
      .eq('status', 'pending'); // Can only cancel pending

    if (error) {
      toast.error(locale === 'fa' ? 'خطا در لغو رزرو' : 'Failed to cancel');
    } else {
      toast.success(locale === 'fa' ? 'رزرو لغو شد' : 'Booking cancelled');
      fetchReservations();
    }
    setCancellingId(null);
  };

  const filtered = activeTab === 'all'
    ? reservations
    : reservations.filter((r) => r.status === activeTab);

  const counts = {
    all:       reservations.length,
    pending:   reservations.filter((r) => r.status === 'pending').length,
    confirmed: reservations.filter((r) => r.status === 'confirmed').length,
    cancelled: reservations.filter((r) => r.status === 'cancelled').length,
  };

  return (
    <div className="min-h-[calc(100vh-64px)] py-12 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-extrabold mb-1">{t('title')}</h1>
            <p className="text-muted-foreground text-sm">
              {counts.all} {locale === 'fa' ? 'رزرو ثبت‌شده' : 'total booking(s)'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={fetchReservations} className="gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" />
              {locale === 'fa' ? 'بروزرسانی' : 'Refresh'}
            </Button>
            <a href={`/${locale}/providers`}>
              <Button size="sm" className="gap-1.5">
                <CalendarDays className="w-3.5 h-3.5" />
                {t('bookService')}
              </Button>
            </a>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            {(['all', 'pending', 'confirmed', 'cancelled'] as const).map((tab) => (
              <TabsTrigger key={tab} value={tab} className="gap-1.5">
                {tab === 'all'
                  ? (locale === 'fa' ? 'همه' : 'All')
                  : ts(tab)}
                <span className="text-xs opacity-70">({counts[tab]})</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab}>
            {loading ? (
              <div className="space-y-4">
                {[1,2,3].map((i) => (
                  <div key={i} className="glass rounded-2xl h-28 animate-pulse bg-muted/30" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="glass-card text-center py-16">
                <CalendarDays className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground">{t('noBookings')}</p>
                <a href={`/${locale}/providers`} className="mt-4 inline-block">
                  <Button size="sm" className="mt-3">{t('bookService')}</Button>
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((reservation) => {
                  const provider = reservation.providers;
                  const provProfile = provider?.profiles;
                  return (
                    <div key={reservation.id} className="glass-card flex flex-col sm:flex-row gap-4">
                      {/* Icon */}
                      <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 text-3xl shrink-0 self-start">
                        {provider ? SERVICE_ICONS[provider.service_type as any] : '📋'}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
                          <div>
                            <h3 className="font-bold">
                              {provProfile?.full_name ?? locale === 'fa' ? 'خدمات‌دهنده' : 'Provider'}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {provider && getServiceLabel(provider.service_type as any, locale)}
                              {provProfile?.city && ` · ${getCityLabel(provProfile.city, locale)}`}
                            </p>
                          </div>
                          <StatusBadge status={reservation.status} />
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays className="w-3.5 h-3.5 shrink-0 text-primary/70" />
                            {jalaliDateLabel(reservation.jalali_date, locale)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 shrink-0 text-primary/70" />
                            {reservation.start_time} – {reservation.end_time}
                          </span>
                          {reservation.payments && (
                            <span className="flex items-center gap-1.5">
                              <StatusBadge status={reservation.payments.status as any} size="sm" />
                            </span>
                          )}
                        </div>

                        {reservation.description && (
                          <p className="mt-2 text-sm text-muted-foreground italic line-clamp-1">
                            {reservation.description}
                          </p>
                        )}
                      </div>

                      {/* Cancel button */}
                      {reservation.status === 'pending' && (
                        <div className="shrink-0 self-end sm:self-center">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10"
                            disabled={cancellingId === reservation.id}
                            loading={cancellingId === reservation.id}
                            onClick={() => handleCancel(reservation.id)}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            {locale === 'fa' ? 'لغو رزرو' : 'Cancel'}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
