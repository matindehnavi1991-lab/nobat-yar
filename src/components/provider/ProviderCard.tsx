import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, Star, CalendarCheck } from 'lucide-react';
import { getCityLabel, getServiceLabel, SERVICE_ICONS } from '@/lib/utils';
import type { Provider } from '@/types';

interface ProviderCardProps {
  provider: Provider;
}

export default function ProviderCard({ provider }: ProviderCardProps) {
  const t      = useTranslations('providers');
  const locale = useLocale();
  const profile = provider.profiles;

  // Pick a sample portfolio image if available
  const coverImage = provider.portfolio_images?.[0]?.url;

  // Get today's Iranian weekday name
  const now = new Date();
  const iranianDayIndex = (now.getDay() + 1) % 7;
  const dayNames = ['saturday','sunday','monday','tuesday','wednesday','thursday','friday'] as const;
  const todayDayName = dayNames[iranianDayIndex];
  const todayHours   = provider.working_hours?.[todayDayName];
  const isOpenToday  = todayHours?.open === true;

  return (
    <article className="glass-card overflow-hidden flex flex-col group">
      {/* Cover / service icon */}
      <div className="relative h-44 bg-gradient-card-dark dark:bg-gradient-card-dark rounded-t-2xl overflow-hidden flex items-center justify-center">
        {coverImage ? (
          <img
            src={coverImage}
            alt={profile?.full_name ?? ''}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="text-6xl opacity-60">
            {SERVICE_ICONS[provider.service_type]}
          </div>
        )}
        {/* Status dot */}
        <div className={`absolute top-3 end-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
          isOpenToday
            ? 'bg-emerald-500/80 text-white'
            : 'bg-gray-500/70 text-white'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isOpenToday ? 'bg-white animate-pulse' : 'bg-white/60'}`} />
          {isOpenToday ? t('open') : t('closed')}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        {/* Name & service */}
        <div>
          <h3 className="font-bold text-lg leading-tight mb-1 group-hover:text-primary transition-colors">
            {profile?.full_name ?? '—'}
          </h3>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <span className="text-base">{SERVICE_ICONS[provider.service_type]}</span>
            {getServiceLabel(provider.service_type, locale)}
          </span>
        </div>

        {/* City & hours */}
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          {profile?.city && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-primary/70" />
              {getCityLabel(profile.city, locale)}
            </div>
          )}
          {isOpenToday && todayHours && (
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 shrink-0 text-primary/70" />
              {todayHours.start} – {todayHours.end}
            </div>
          )}
          {!isOpenToday && (
            <div className="flex items-center gap-1.5 text-muted-foreground/60">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {t('closedToday')}
            </div>
          )}
        </div>

        {/* Portfolio preview */}
        {provider.portfolio_images.length > 0 && (
          <div className="flex gap-1.5 overflow-hidden">
            {provider.portfolio_images.slice(0, 3).map((img, i) => (
              <div key={i} className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                <img src={img.url} alt={img.caption ?? ''} className="w-full h-full object-cover" />
              </div>
            ))}
            {provider.portfolio_images.length > 3 && (
              <div className="w-14 h-12 rounded-lg bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground shrink-0">
                +{provider.portfolio_images.length - 3}
              </div>
            )}
          </div>
        )}

        {/* CTA */}
        <div className="mt-auto pt-2 flex gap-2">
          <Link href={`/providers/${provider.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              {t('viewProfile')}
            </Button>
          </Link>
          <Link href={`/providers/${provider.id}/book`} className="flex-1">
            <Button size="sm" className="w-full gap-1.5">
              <CalendarCheck className="w-3.5 h-3.5" />
              {t('bookNow')}
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
