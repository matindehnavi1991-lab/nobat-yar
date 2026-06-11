import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ServiceType, ReservationStatus, PaymentStatus, CityKey } from '@/types';

// Re-export constants so components can import from one place
export { CITIES, SERVICE_TYPES, DAY_NAMES } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format Rials into Tomans with locale-aware separators */
export function formatCurrency(rials: number, locale: string = 'fa'): string {
  const tomans = Math.round(rials / 10);
  if (locale === 'fa') {
    return new Intl.NumberFormat('fa-IR').format(tomans) + ' تومان';
  }
  return new Intl.NumberFormat('en-US').format(tomans) + ' Tomans';
}

/** Convert Persian/Arabic numerals to Western numerals */
export function toEnglishDigits(str: string): string {
  return str
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/** Convert Western numerals to Persian numerals */
export function toPersianDigits(str: string | number): string {
  return String(str).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d)]);
}

/** Map service type key → service icon emoji */
export const SERVICE_ICONS: Record<ServiceType, string> = {
  medical:      '🏥',
  hairdressing: '✂️',
  beauty:       '💆',
  car_repair:   '🔧',
};

/** Map city key → display name in English */
export const CITY_LABELS_EN: Record<CityKey, string> = {
  tehran:    'Tehran',
  neyshabur: 'Neyshabur',
  mashhad:   'Mashhad',
  shiraz:    'Shiraz',
  isfahan:   'Isfahan',
  tabriz:    'Tabriz',
  karaj:     'Karaj',
  qom:       'Qom',
  ahvaz:     'Ahvaz',
  kermanshah:'Kermanshah',
};

/** Map city key → display name in Persian */
export const CITY_LABELS_FA: Record<CityKey, string> = {
  tehran:    'تهران',
  neyshabur: 'نیشابور',
  mashhad:   'مشهد',
  shiraz:    'شیراز',
  isfahan:   'اصفهان',
  tabriz:    'تبریز',
  karaj:     'کرج',
  qom:       'قم',
  ahvaz:     'اهواز',
  kermanshah:'کرمانشاه',
};

export function getCityLabel(city: string, locale: string): string {
  if (locale === 'fa') return CITY_LABELS_FA[city as CityKey] ?? city;
  return CITY_LABELS_EN[city as CityKey] ?? city;
}

/** Map service type → display label */
export const SERVICE_LABELS_EN: Record<ServiceType, string> = {
  medical:      'Medical',
  hairdressing: 'Hairdressing',
  beauty:       'Beauty & Spa',
  car_repair:   'Car Repair',
};

export const SERVICE_LABELS_FA: Record<ServiceType, string> = {
  medical:      'پزشکی',
  hairdressing: 'پیرایش',
  beauty:       'زیبایی و اسپا',
  car_repair:   'تعمیرات خودرو',
};

export function getServiceLabel(service: string, locale: string): string {
  if (locale === 'fa') return SERVICE_LABELS_FA[service as ServiceType] ?? service;
  return SERVICE_LABELS_EN[service as ServiceType] ?? service;
}

/** Status badge colour classes */
export const STATUS_COLORS: Record<ReservationStatus, string> = {
  pending:   'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  confirmed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  paid:    'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  failed:  'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

/** Generate a short UUID-like authority token for payment simulation */
export function generateAuthority(): string {
  return 'A' + Math.random().toString(36).substring(2, 12).toUpperCase() +
    Date.now().toString(36).toUpperCase();
}

/** Truncate long strings with ellipsis */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '…';
}

/** Parse HH:mm into total minutes */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Format total minutes back to HH:mm */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}
