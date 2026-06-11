'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import JalaliCalendar from '@/components/booking/JalaliCalendar';
import TimeSlots from '@/components/booking/TimeSlots';
import StatusBadge from '@/components/common/StatusBadge';
import { createClient } from '@/lib/supabase/client';
import { generateTimeSlots, jalaliDateLabel, jalaliToGregorian, parseJalaliString } from '@/lib/jalali';
import { getServiceLabel, formatCurrency, SERVICE_ICONS, BOOKING_AMOUNT } from '@/lib/utils';
import { CalendarDays, Clock, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Provider, TimeSlot, WorkingHours, DayName } from '@/types';

// Maps JS getDay() → DayName in Iranian week (Sat=0 … Fri=6)
const IRANIAN_DAY_NAMES: DayName[] = ['saturday','sunday','monday','tuesday','wednesday','thursday','friday'];
function getDayName(dateStr: string): DayName {
  const { jy, jm, jd } = parseJalaliString(dateStr);
  const gregDate = jalaliToGregorian(jy, jm, jd);
  return IRANIAN_DAY_NAMES[(gregDate.getDay() + 1) % 7];
}

interface BookingPageProps {
  params: { locale: string; id: string };
}

export default function BookingPage({ params: { locale, id } }: BookingPageProps) {
  const t      = useTranslations('booking');
  const tp     = useTranslations('payment');
  const router = useRouter();
  const isRtl  = locale === 'fa';
  const Arrow  = isRtl ? ArrowLeft : ArrowRight;

  const [provider,      setProvider]      = useState<Provider | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [selectedDate,  setSelectedDate]  = useState<string | null>(null);
  const [slots,         setSlots]         = useState<TimeSlot[]>([]);
  const [selectedSlot,  setSelectedSlot]  = useState<TimeSlot | null>(null);
  const [description,   setDescription]   = useState('');
  const [slotsLoading,  setSlotsLoading]  = useState(false);
  const [submitting,    setSubmitting]    = useState(false);
  const [currentUser,   setCurrentUser]   = useState<string | null>(null);

  // Load provider
  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('providers')
      .select('*, profiles(*)')
      .eq('id', id)
      .eq('is_active', true)
      .single()
      .then(({ data }) => {
        if (!data) { setLoading(false); return; }
        setProvider(data as Provider);
        setLoading(false);
      });
    supabase.auth.getUser().then(({ data: { user } }) => {
      setCurrentUser(user?.id ?? null);
    });
  }, [id]);

  // Fetch booked slots when date is selected
  const fetchSlots = useCallback(async (dateStr: string) => {
    if (!provider) return;
    setSlotsLoading(true);
    setSelectedSlot(null);

    const dayName = getDayName(dateStr);
    const dayHours = provider.working_hours?.[dayName];

    if (!dayHours?.open || provider.off_days.includes(dayName) || provider.holidays.includes(dateStr)) {
      setSlots([]);
      setSlotsLoading(false);
      return;
    }

    const supabase = createClient();
    const { data: bookedRaw } = await supabase
      .from('reservations')
      .select('start_time, end_time')
      .eq('provider_id', id)
      .eq('jalali_date', dateStr)
      .in('status', ['pending', 'confirmed']);

    const booked = bookedRaw ?? [];
    const generated = generateTimeSlots(dayHours.start, dayHours.end, booked);
    setSlots(generated);
    setSlotsLoading(false);
  }, [provider, id]);

  useEffect(() => {
    if (selectedDate) fetchSlots(selectedDate);
  }, [selectedDate, fetchSlots]);

  const handleBook = async () => {
    if (!currentUser) {
      toast.error(locale === 'fa' ? 'ابتدا وارد شوید' : 'Please sign in first');
      router.push('/auth/login');
      return;
    }
    if (!selectedDate || !selectedSlot) {
      toast.error(locale === 'fa' ? 'تاریخ و ساعت را انتخاب کنید' : 'Please select a date and time');
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    try {
      // Create reservation draft
      const { data: reservation, error: resErr } = await supabase
        .from('reservations')
        .insert({
          customer_id:  currentUser,
          provider_id:  id,
          service_type: provider!.service_type,
          jalali_date:  selectedDate,
          start_time:   selectedSlot.start,
          end_time:     selectedSlot.end,
          description:  description || null,
          status:       'pending',
        })
        .select()
        .single();

      if (resErr || !reservation) throw new Error(resErr?.message ?? 'Insert failed');

      // Initiate payment
      const res = await fetch('/api/payment/initiate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservationId: reservation.id,
          amount:        BOOKING_AMOUNT,
          locale,
        }),
      });
      const { redirect_url } = await res.json();
      window.location.href = redirect_url;
    } catch (err) {
      toast.error(locale === 'fa' ? 'خطایی رخ داد' : 'An error occurred');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="glass rounded-2xl p-12 text-center">
          <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">{locale === 'fa' ? 'در حال بارگذاری…' : 'Loading…'}</p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="glass-card text-center p-12">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <p className="text-muted-foreground">
            {locale === 'fa' ? 'خدمات‌دهنده یافت نشد.' : 'Provider not found.'}
          </p>
        </div>
      </div>
    );
  }

  const profile = provider.profiles!;

  return (
    <div className="min-h-[calc(100vh-64px)] py-12 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-extrabold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground mb-8">
          {locale === 'fa' ? `رزرو نوبت نزد ${profile.full_name}` : `Book with ${profile.full_name}`}
        </p>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Left: Calendar + Slots + Form ── */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Calendar */}
            <div>
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-primary" />
                {t('selectDate')}
              </h2>
              <JalaliCalendar
                workingHours={provider.working_hours}
                holidays={provider.holidays}
                offDays={provider.off_days}
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
              />
            </div>

            {/* Time slots */}
            {selectedDate && (
              <div className="animate-fade-in">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  {t('selectTime')}
                  {selectedDate && (
                    <span className="text-sm font-normal text-muted-foreground ms-2">
                      {jalaliDateLabel(selectedDate, locale)}
                    </span>
                  )}
                </h2>
                <TimeSlots
                  slots={slots}
                  selectedSlot={selectedSlot}
                  onSlotSelect={setSelectedSlot}
                  loading={slotsLoading}
                />
              </div>
            )}

            {/* Description */}
            {selectedSlot && (
              <div className="animate-fade-in">
                <Label htmlFor="description" className="text-base font-bold mb-2 block">
                  {t('description')}
                </Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('descriptionPlaceholder')}
                  rows={3}
                />
              </div>
            )}
          </div>

          {/* ── Right: Summary & Confirm ── */}
          <div className="lg:col-span-1">
            <div className="glass-card sticky top-24">
              <h2 className="text-lg font-bold mb-5">{t('summary')}</h2>

              <ul className="space-y-3 text-sm mb-6">
                <li className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{t('provider')}</span>
                  <span className="font-medium text-end">{profile.full_name}</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{t('service')}</span>
                  <span className="font-medium text-end">
                    {SERVICE_ICONS[provider.service_type]} {getServiceLabel(provider.service_type, locale)}
                  </span>
                </li>
                {selectedDate && (
                  <li className="flex justify-between gap-2">
                    <span className="text-muted-foreground">{t('date')}</span>
                    <span className="font-medium text-end">{jalaliDateLabel(selectedDate, locale)}</span>
                  </li>
                )}
                {selectedSlot && (
                  <li className="flex justify-between gap-2">
                    <span className="text-muted-foreground">{t('time')}</span>
                    <span className="font-medium">{selectedSlot.start} – {selectedSlot.end}</span>
                  </li>
                )}
                <li className="flex justify-between gap-2 pt-3 border-t border-border/40">
                  <span className="text-muted-foreground">{t('paymentAmount')}</span>
                  <span className="font-bold text-primary">
                    {formatCurrency(BOOKING_AMOUNT, locale)}
                  </span>
                </li>
              </ul>

              {!selectedDate && (
                <p className="text-xs text-muted-foreground text-center mb-4">
                  {t('selectDateFirst')}
                </p>
              )}

              <Button
                className="w-full gap-2"
                size="lg"
                disabled={!selectedDate || !selectedSlot || submitting}
                loading={submitting}
                onClick={handleBook}
              >
                {t('confirm')}
                <Arrow className="w-4 h-4" />
              </Button>

              {!currentUser && (
                <p className="mt-3 text-xs text-center text-muted-foreground">
                  {locale === 'fa'
                    ? '⚠ برای رزرو باید وارد شوید'
                    : '⚠ You must sign in to book'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
