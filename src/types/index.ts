// ============================================================
// NobatYar Type Definitions
// ============================================================

export type Locale = 'fa' | 'en';

export type UserRole = 'customer' | 'provider' | 'admin';

export type ServiceType = 'medical' | 'hairdressing' | 'beauty' | 'car_repair';

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export type DayName =
  | 'saturday'
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday';

// ── Database row types ───────────────────────────────────────

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkingHourEntry {
  open: boolean;
  start: string; // "HH:mm"
  end: string;   // "HH:mm"
}

export type WorkingHours = Record<DayName, WorkingHourEntry>;

export interface PortfolioImage {
  url: string;
  caption?: string;
}

export interface Provider {
  id: string;
  profile_id: string;
  service_type: ServiceType;
  description: string | null;
  address: string | null;
  working_hours: WorkingHours;
  off_days: DayName[];
  holidays: string[]; // Jalali date strings e.g. "1403/06/31"
  portfolio_images: PortfolioImage[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  profiles?: Profile;
}

export interface Reservation {
  id: string;
  customer_id: string;
  provider_id: string;
  service_type: ServiceType;
  jalali_date: string;
  start_time: string;
  end_time: string;
  status: ReservationStatus;
  description: string | null;
  payment_id: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  profiles?: Profile;        // customer
  providers?: Provider & { profiles?: Profile }; // provider with profile
  payments?: Payment;
}

export interface Payment {
  id: string;
  reservation_id: string | null;
  amount: number;
  gateway: string;
  authority: string | null;
  transaction_id: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

// ── UI / Form types ──────────────────────────────────────────

export interface SearchParams {
  city?: string;
  service?: ServiceType;
}

export interface BookingFormData {
  providerId: string;
  jalaliDate: string;
  startTime: string;
  endTime: string;
  description: string;
}

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
}

export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

// ── Zarinpal types ───────────────────────────────────────────

export interface ZarinpalInitiateResponse {
  authority: string;
  redirect_url: string;
}

export interface ZarinpalVerifyResponse {
  success: boolean;
  ref_id?: string;
  message?: string;
}

// ── Admin filters ────────────────────────────────────────────

export interface AdminFilters {
  status?: ReservationStatus | 'all';
  city?: string;
  service_type?: ServiceType | 'all';
  date_from?: string; // Jalali date string
  date_to?: string;
}

// ── Constants ────────────────────────────────────────────────

export const SERVICE_TYPES: ServiceType[] = [
  'medical',
  'hairdressing',
  'beauty',
  'car_repair',
];

export const CITIES = [
  'tehran',
  'neyshabur',
  'mashhad',
  'shiraz',
  'isfahan',
  'tabriz',
  'karaj',
  'qom',
  'ahvaz',
  'kermanshah',
] as const;

export type CityKey = typeof CITIES[number];

export const DAY_NAMES: DayName[] = [
  'saturday',
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
];

export const DEFAULT_WORKING_HOURS: WorkingHours = {
  saturday:  { open: true,  start: '09:00', end: '17:00' },
  sunday:    { open: true,  start: '09:00', end: '17:00' },
  monday:    { open: true,  start: '09:00', end: '17:00' },
  tuesday:   { open: true,  start: '09:00', end: '17:00' },
  wednesday: { open: true,  start: '09:00', end: '17:00' },
  thursday:  { open: true,  start: '09:00', end: '17:00' },
  friday:    { open: false, start: '',      end: '' },
};

export const BOOKING_AMOUNT = 500000; // 50,000 Tomans in Rials
export const SLOT_DURATION_MINUTES = 30;
