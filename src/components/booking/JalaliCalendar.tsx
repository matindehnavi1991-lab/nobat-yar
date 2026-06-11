'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  buildCalendarGrid,
  todayJalali,
  JALALI_MONTHS_FA,
  JALALI_MONTHS_EN,
  WEEK_DAYS_FA,
  WEEK_DAYS_EN,
  isWorkingDay,
  isHoliday,
  type CalendarCell,
} from '@/lib/jalali';
import { toPersianDigits } from '@/lib/utils';
import type { WorkingHours, DayName } from '@/types';
import { cn } from '@/lib/utils';

interface JalaliCalendarProps {
  workingHours: WorkingHours;
  holidays: string[];
  offDays: DayName[];
  selectedDate: string | null;
  onDateSelect: (dateStr: string) => void;
  /** Optional: set of dates that have at least one booked slot (for visual hint) */
  fullyBookedDates?: string[];
}

export default function JalaliCalendar({
  workingHours,
  holidays,
  offDays,
  selectedDate,
  onDateSelect,
  fullyBookedDates = [],
}: JalaliCalendarProps) {
  const locale = useLocale();
  const today  = todayJalali();

  const [viewYear,  setViewYear]  = useState(today.jy);
  const [viewMonth, setViewMonth] = useState(today.jm);

  const months   = locale === 'fa' ? JALALI_MONTHS_FA : JALALI_MONTHS_EN;
  const weekDays = locale === 'fa' ? WEEK_DAYS_FA      : WEEK_DAYS_EN;

  const grid = buildCalendarGrid(viewYear, viewMonth);

  const goToPrevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear((y) => y - 1); }
    else { setViewMonth((m) => m - 1); }
  };

  const goToNextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear((y) => y + 1); }
    else { setViewMonth((m) => m + 1); }
  };

  /** Determine whether a cell is selectable */
  function isCellDisabled(cell: CalendarCell): boolean {
    if (!cell.isCurrentMonth) return true;
    if (cell.isPast) return true;
    // Check working day
    if (!isWorkingDay(cell.dayName, workingHours)) return true;
    // Check off_days
    if (offDays.includes(cell.dayName)) return true;
    // Check holidays
    if (isHoliday(cell.dateStr, holidays)) return true;
    return false;
  }

  function getCellClass(cell: CalendarCell): string {
    const disabled = isCellDisabled(cell);
    const selected = cell.dateStr === selectedDate;
    const isToday  = cell.isToday;
    const fullyBooked = fullyBookedDates.includes(cell.dateStr);

    if (!cell.isCurrentMonth) return 'cal-day cal-day-other-month';
    if (disabled) return 'cal-day cal-day-disabled';
    if (selected) return 'cal-day cal-day-selected';
    if (fullyBooked && !selected)
      return 'cal-day text-muted-foreground bg-muted/50 cursor-pointer hover:bg-muted';
    if (isToday) return 'cal-day cal-day-today';
    return 'cal-day';
  }

  const yearLabel = locale === 'fa' ? toPersianDigits(viewYear) : viewYear;

  return (
    <div className="glass rounded-2xl p-4 sm:p-5 select-none">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={goToPrevMonth}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Previous month"
        >
          {locale === 'fa' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <div className="text-center">
          <span className="font-bold text-base">
            {months[viewMonth - 1]}
          </span>
          <span className="text-muted-foreground text-sm ms-2">{yearLabel}</span>
        </div>

        <button
          onClick={goToNextMonth}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Next month"
        >
          {locale === 'fa' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* ── Weekday headers ── */}
      <div className="grid grid-cols-7 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="flex items-center justify-center h-8 text-xs font-semibold text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      {/* ── Calendar grid ── */}
      <div className="grid grid-cols-7 gap-y-1">
        {grid.flat().map((cell, idx) => {
          const disabled = isCellDisabled(cell);
          const cellClass = getCellClass(cell);
          const dayNum = locale === 'fa' ? toPersianDigits(cell.jd) : cell.jd;

          return (
            <div key={idx} className="flex items-center justify-center">
              <button
                disabled={disabled}
                onClick={() => !disabled && onDateSelect(cell.dateStr)}
                className={cn(cellClass, 'text-xs sm:text-sm')}
                title={cell.dateStr}
                aria-label={cell.dateStr}
                aria-pressed={cell.dateStr === selectedDate}
              >
                {dayNum}
                {/* Small dot for fully booked */}
                {fullyBookedDates.includes(cell.dateStr) && !disabled && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-amber-400" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* ── Legend ── */}
      <div className="mt-4 pt-3 border-t border-border/40 flex flex-wrap gap-3 text-xs text-muted-foreground justify-center">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-primary/80" />
          {locale === 'fa' ? 'انتخاب‌شده' : 'Selected'}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full ring-2 ring-primary" />
          {locale === 'fa' ? 'امروز' : 'Today'}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
          {locale === 'fa' ? 'غیرفعال' : 'Unavailable'}
        </span>
      </div>
    </div>
  );
}
