import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import PortfolioGallery from '@/components/provider/PortfolioGallery';
import StatusBadge from '@/components/common/StatusBadge';
import { MapPin, Clock, CalendarCheck, Star, Phone } from 'lucide-react';
import { getCityLabel, getServiceLabel, SERVICE_ICONS } from '@/lib/utils';
import { JALALI_MONTHS_FA, JALALI_MONTHS_EN } from '@/lib/jalali';
import type { Provider, DayName } from '@/types';

interface ProviderProfilePageProps {
  params: { locale: string; id: string };
}

const DAY_LABELS: Record<DayName, { fa: string; en: string }> = {
  saturday:  { fa: 'شنبه',       en: 'Saturday' },
  sunday:    { fa: 'یک‌شنبه',   en: 'Sunday' },
  monday:    { fa: 'دوشنبه',    en: 'Monday' },
  tuesday:   { fa: 'سه‌شنبه',  en: 'Tuesday' },
  wednesday: { fa: 'چهارشنبه', en: 'Wednesday' },
  thursday:  { fa: 'پنج‌شنبه', en: 'Thursday' },
  friday:    { fa: 'جمعه',      en: 'Friday' },
};

export default async function ProviderProfilePage({ params: { locale, id } }: ProviderProfilePageProps) {
  const t = await getTranslations({ locale });
  const supabase = await createClient();

  const { data: provider } = await supabase
    .from('providers')
    .select('*, profiles(*)')
    .eq('id', id)
    .eq('is_active', true)
    .single();

  if (!provider) notFound();

  const p = provider as Provider;
  const profile = p.profiles!;
  const workingHours = p.working_hours ?? {};
  const openDays = Object.entries(workingHours).filter(([, v]) => v.open);
  const months = locale === 'fa' ? JALALI_MONTHS_FA : JALALI_MONTHS_EN;

  return (
    <div className="min-h-[calc(100vh-64px)] py-12 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4 max-w-5xl">

        {/* ── Hero card ── */}
        <div className="glass-card mb-8 overflow-hidden">
          {/* Cover strip */}
          <div className="h-32 bg-gradient-to-r from-primary/40 via-violet-600/30 to-blue-700/30 rounded-t-2xl -mx-6 -mt-6 mb-6 flex items-end px-6 pb-4">
            <div className="flex items-end gap-4">
              <div className="w-20 h-20 rounded-2xl bg-primary/20 border-2 border-border flex items-center justify-center text-4xl shadow-lg -mb-6">
                {SERVICE_ICONS[p.service_type]}
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold mb-1">{profile.full_name}</h1>
              <div className="flex flex-wrap gap-2 items-center text-sm text-muted-foreground">
                <span className="glass px-3 py-1 rounded-full border border-primary/30 text-primary text-xs font-semibold">
                  {SERVICE_ICONS[p.service_type]} {getServiceLabel(p.service_type, locale)}
                </span>
                {profile.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {getCityLabel(profile.city, locale)}
                  </span>
                )}
              </div>
              {p.description && (
                <p className="mt-3 text-muted-foreground leading-relaxed max-w-xl">{p.description}</p>
              )}
              {p.address && (
                <p className="mt-2 text-sm text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-primary/70" />
                  {p.address}
                </p>
              )}
            </div>
            <Link href={`/providers/${id}/book`} className="shrink-0">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                <CalendarCheck className="w-5 h-5" />
                {t('providers.bookNow')}
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* ── Portfolio ── */}
          <div className="md:col-span-2">
            <div className="glass-card mb-6">
              <h2 className="text-lg font-bold mb-4">{t('providers.portfolio')}</h2>
              <PortfolioGallery images={p.portfolio_images ?? []} />
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div className="flex flex-col gap-6">
            {/* Working Hours */}
            <div className="glass-card">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                {t('providers.workingHours')}
              </h2>
              <ul className="space-y-2">
                {(Object.entries(workingHours) as [DayName, { open: boolean; start: string; end: string }][]).map(([day, hours]) => (
                  <li key={day} className="flex items-center justify-between text-sm">
                    <span className={hours.open ? 'font-medium' : 'text-muted-foreground'}>
                      {DAY_LABELS[day][locale as 'fa' | 'en']}
                    </span>
                    {hours.open ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        {hours.start} – {hours.end}
                      </span>
                    ) : (
                      <span className="text-muted-foreground/60 text-xs">
                        {t('providers.closed')}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Holidays */}
            {p.holidays && p.holidays.length > 0 && (
              <div className="glass-card">
                <h2 className="text-lg font-bold mb-4">
                  {t('providers.holidays')}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {p.holidays.map((h) => {
                    const [jy, jm, jd] = h.split('/');
                    return (
                      <span key={h} className="glass px-3 py-1 rounded-full text-xs border border-amber-500/30 text-amber-700 dark:text-amber-300">
                        {jd} {months[parseInt(jm) - 1]} {jy}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Book CTA */}
            <Link href={`/providers/${id}/book`}>
              <Button className="w-full gap-2" size="lg">
                <CalendarCheck className="w-5 h-5" />
                {t('providers.bookNow')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
