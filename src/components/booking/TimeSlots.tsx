'use client';

import { useTranslations, useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import type { TimeSlot } from '@/types';

interface TimeSlotsProps {
  slots: TimeSlot[];
  selectedSlot: { start: string; end: string } | null;
  onSlotSelect: (slot: TimeSlot) => void;
  loading?: boolean;
}

export default function TimeSlots({ slots, selectedSlot, onSlotSelect, loading = false }: TimeSlotsProps) {
  const t      = useTranslations('booking');
  const locale = useLocale();

  if (loading) {
    return (
      <div className="glass rounded-2xl p-5">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-12 rounded-xl bg-muted/50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="glass rounded-2xl p-5 text-center text-muted-foreground text-sm py-10">
        {t('noSlots')}
      </div>
    );
  }

  const isSelected = (s: TimeSlot) =>
    selectedSlot?.start === s.start && selectedSlot?.end === s.end;

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
        {slots.map((slot) => {
          const selected = isSelected(slot);
          return (
            <button
              key={slot.start}
              disabled={!slot.available}
              onClick={() => slot.available && onSlotSelect(slot)}
              className={cn(
                'flex flex-col items-center justify-center py-2.5 px-1 rounded-xl text-xs font-semibold transition-all duration-150',
                slot.available && !selected && 'slot-available',
                !slot.available && 'slot-booked',
                selected && 'slot-selected',
              )}
              aria-pressed={selected}
            >
              <span className="text-sm leading-none">{slot.start}</span>
              <span className="text-[10px] opacity-70 mt-0.5">
                {slot.available ? t('available') : t('booked')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-border/40 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500/50" />
          {t('available')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gray-300/50 dark:bg-gray-600/40" />
          {t('booked')}
        </span>
        {selectedSlot && (
          <span className="flex items-center gap-1.5 text-primary font-semibold">
            <span className="w-3 h-3 rounded bg-primary/30 border-2 border-primary" />
            {locale === 'fa' ? 'انتخاب‌شده' : 'Selected'}:{' '}
            {selectedSlot.start} – {selectedSlot.end}
          </span>
        )}
      </div>
    </div>
  );
}
