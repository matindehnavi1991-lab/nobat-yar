'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Stethoscope } from 'lucide-react';
import { CITIES, SERVICE_TYPES } from '@/types';
import { getCityLabel, getServiceLabel, SERVICE_ICONS } from '@/lib/utils';

export default function SearchBar({ className }: { className?: string }) {
  const t      = useTranslations('search');
  const ts     = useTranslations('services');
  const tc     = useTranslations('cities');
  const locale = useLocale();
  const router = useRouter();

  const [city,    setCity]    = useState('');
  const [service, setService] = useState('');

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (city)    params.set('city', city);
    if (service) params.set('service', service);
    router.push(`/providers?${params.toString()}`);
  };

  const selectClass =
    'flex-1 min-w-0 h-12 px-4 rounded-xl border border-border bg-background/80 ' +
    'text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/60 ' +
    'backdrop-blur-sm transition-all duration-200 cursor-pointer';

  return (
    <div className={`glass rounded-2xl p-4 shadow-xl ${className ?? ''}`}>
      <div className="flex flex-col sm:flex-row gap-3">
        {/* City selector */}
        <div className="relative flex-1">
          <MapPin className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={`${selectClass} ps-10`}
          >
            <option value="">{tc('all')}</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{getCityLabel(c, locale)}</option>
            ))}
          </select>
        </div>

        {/* Service type selector */}
        <div className="relative flex-1">
          <Stethoscope className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={`${selectClass} ps-10`}
          >
            <option value="">{ts('all')}</option>
            {SERVICE_TYPES.map((s) => (
              <option key={s} value={s}>
                {SERVICE_ICONS[s]} {getServiceLabel(s, locale)}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={handleSearch} className="h-12 px-8 gap-2 whitespace-nowrap">
          <Search className="w-4 h-4" />
          {t('button')}
        </Button>
      </div>
    </div>
  );
}
