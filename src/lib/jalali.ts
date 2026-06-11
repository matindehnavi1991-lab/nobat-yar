/**
 * Jalali (Shamsi) date utilities for NobatYar
 * Uses jalaali-js for Gregorian ↔ Jalali conversions.
 */
import jalaali from 'jalaali-js';
import type { JalaliDate, DayName, WorkingHours, TimeSlot } from '@/types';
import { timeToMinutes, minutesToTime, toPersianDigits } from './utils';

// ── Month & day names ─────────────────────────────────────────

export const JALALI_MONTHS_FA = [
  'فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور',
  'مهر','آبان','آذر','دی','بهمن','اسفند',
];

export const JALALI_MONTHS_EN = [
  'Farvardin','Ordibehesht','Khordad','Tir','Mordad','Shahrivar',
  'Mehr','Aban','Azar','Dey','Bahman','Esfand',
];

// Iranian week starts on Saturday
export const WEEK_DAYS_FA = ['ش','ی','د','س','چ','پ','ج'];
export const WEEK_DAYS_EN = ['Sa','Su','Mo','Tu','We','Th','Fr'];

// Maps Iranian weekday position (0=Sat … 6=Fri) → DayName key
const IRANIAN_DAY_NAMES: DayName[] = [
  'saturday','sunday','monday','tuesday','wednesday','thursday','friday',
];

// ── Conversion helpers ────────────────────────────────────────

/** Today in Jalali */
export function todayJalali(): JalaliDate {
  const now = new Date();
  const { jy, jm, jd } = jalaali.toJalaali(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
  );
  return { jy, jm, jd };
}

/** Gregorian Date → Jalali */
export function gregorianToJalali(date: Date): JalaliDate {
  const { jy, jm, jd } = jalaali.toJalaali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  return { jy, jm, jd };
}

/** Jalali → Gregorian Date */
export function jalaliToGregorian(jy: number, jm: number, jd: number): Date {
  const { gy, gm, gd } = jalaali.toGregorian(jy, jm, jd);
  return new Date(gy, gm - 1, gd);
}

/** Parse "1403/05/15" → JalaliDate */
export function parseJalaliString(dateStr: string): JalaliDate {
  const [jy, jm, jd] = dateStr.split('/').map(Number);
  return { jy, jm, jd };
}

/** JalaliDate → "1403/05/15" */
export function formatJalaliDate({ jy, jm, jd }: JalaliDate): string {
  return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
}

/** Returns the number of days in a Jalali month */
export function jalaliMonthLength(jy: number, jm: number): number {
  return jalaali.jalaaliMonthLength(jy, jm);
}

/** Compare two Jalali date strings ("1403/05/15").  -1 | 0 | 1 */
export function compareJalaliStrings(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/** Is a given Jalali date string in the past (before today)? */
export function isJalaliPast(dateStr: string): boolean {
  const today = todayJalali();
  const todayStr = formatJalaliDate(today);
  return compareJalaliStrings(dateStr, todayStr) < 0;
}

/** Is a given Jalali date string today? */
export function isJalaliToday(dateStr: string): boolean {
  return dateStr === formatJalaliDate(todayJalali());
}

// ── Calendar grid ─────────────────────────────────────────────

export interface CalendarCell {
  jy: number;
  jm: number;
  jd: number;
  dateStr: string;       // "jy/jm/jd" formatted
  isCurrentMonth: boolean;
  isPast: boolean;
  isToday: boolean;
  iranianWeekDay: number; // 0=Sat … 6=Fri
  dayName: DayName;
}

/**
 * Build a 6×7 grid of CalendarCells for a Jalali month.
 * Empty cells at start/end are from adjacent months.
 */
export function buildCalendarGrid(jy: number, jm: number): CalendarCell[][] {
  const today = todayJalali();
  const todayStr = formatJalaliDate(today);
  const daysInMonth = jalaliMonthLength(jy, jm);

  // Find the weekday of the 1st of this month (0=Sat … 6=Fri)
  const firstGreg = jalaliToGregorian(jy, jm, 1);
  const jsDay = firstGreg.getDay(); // 0=Sun…6=Sat
  const firstWeekDay = (jsDay + 1) % 7; // convert to Iranian (0=Sat…6=Fri)

  // Days from previous month to pad
  const prevMonthDays = firstWeekDay;
  const prevJm = jm === 1 ? 12 : jm - 1;
  const prevJy = jm === 1 ? jy - 1 : jy;
  const prevMonthLength = jalaliMonthLength(prevJy, prevJm);

  const cells: CalendarCell[] = [];

  // Preceding month cells
  for (let i = prevMonthDays - 1; i >= 0; i--) {
    const jd = prevMonthLength - i;
    const dateStr = formatJalaliDate({ jy: prevJy, jm: prevJm, jd });
    const greg = jalaliToGregorian(prevJy, prevJm, jd);
    const iranianWeekDay = (greg.getDay() + 1) % 7;
    cells.push({
      jy: prevJy, jm: prevJm, jd, dateStr,
      isCurrentMonth: false,
      isPast: compareJalaliStrings(dateStr, todayStr) < 0,
      isToday: dateStr === todayStr,
      iranianWeekDay,
      dayName: IRANIAN_DAY_NAMES[iranianWeekDay],
    });
  }

  // Current month cells
  for (let jd = 1; jd <= daysInMonth; jd++) {
    const dateStr = formatJalaliDate({ jy, jm, jd });
    const greg = jalaliToGregorian(jy, jm, jd);
    const iranianWeekDay = (greg.getDay() + 1) % 7;
    cells.push({
      jy, jm, jd, dateStr,
      isCurrentMonth: true,
      isPast: compareJalaliStrings(dateStr, todayStr) < 0,
      isToday: dateStr === todayStr,
      iranianWeekDay,
      dayName: IRANIAN_DAY_NAMES[iranianWeekDay],
    });
  }

  // Next month cells to fill remainder of the 6×7 grid
  const remaining = 42 - cells.length;
  const nextJm = jm === 12 ? 1 : jm + 1;
  const nextJy = jm === 12 ? jy + 1 : jy;
  for (let jd = 1; jd <= remaining; jd++) {
    const dateStr = formatJalaliDate({ jy: nextJy, jm: nextJm, jd });
    const greg = jalaliToGregorian(nextJy, nextJm, jd);
    const iranianWeekDay = (greg.getDay() + 1) % 7;
    cells.push({
      jy: nextJy, jm: nextJm, jd, dateStr,
      isCurrentMonth: false,
      isPast: compareJalaliStrings(dateStr, todayStr) < 0,
      isToday: dateStr === todayStr,
      iranianWeekDay,
      dayName: IRANIAN_DAY_NAMES[iranianWeekDay],
    });
  }

  // Chunk into rows of 7
  const rows: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

// ── Time slot generation ──────────────────────────────────────

/**
 * Generate 30-minute time slots between workingStart and workingEnd,
 * excluding slots that appear in bookedSlots.
 */
export function generateTimeSlots(
  workingStart: string,
  workingEnd: string,
  bookedSlots: Array<{ start_time: string; end_time: string }>,
  slotDuration = 30,
): TimeSlot[] {
  const startMin = timeToMinutes(workingStart);
  const endMin   = timeToMinutes(workingEnd);
  const slots: TimeSlot[] = [];

  for (let t = startMin; t + slotDuration <= endMin; t += slotDuration) {
    const start = minutesToTime(t);
    const end   = minutesToTime(t + slotDuration);
    const booked = bookedSlots.some(
      (b) => b.start_time === start && b.end_time === end,
    );
    slots.push({ start, end, available: !booked });
  }

  return slots;
}

/** Check if a date (by dayName) is a provider's work day */
export function isWorkingDay(dayName: DayName, workingHours: WorkingHours): boolean {
  return workingHours[dayName]?.open === true;
}

/** Check if a Jalali date string is in the provider's holiday list */
export function isHoliday(dateStr: string, holidays: string[]): boolean {
  return holidays.includes(dateStr);
}

/** Formatted Jalali display label — e.g. "۱۵ مرداد ۱۴۰۳" (fa) or "15 Mordad 1403" (en) */
export function jalaliDateLabel(dateStr: string, locale: string): string {
  const { jy, jm, jd } = parseJalaliString(dateStr);
  const monthName = locale === 'fa' ? JALALI_MONTHS_FA[jm - 1] : JALALI_MONTHS_EN[jm - 1];
  if (locale === 'fa') {
    return `${toPersianDigits(jd)} ${monthName} ${toPersianDigits(jy)}`;
  }
  return `${jd} ${monthName} ${jy}`;
}
