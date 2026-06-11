# نوبت‌یار — NobatYar 📅

> **Smart Multi-Vendor Service Booking Platform**  
> پلتفرم رزرو نوبت چندفروشنده‌ای هوشمند

![NobatYar](https://img.shields.io/badge/NobatYar-نوبت‌یار-6b21a8?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🌍 **Bilingual** | Full Persian (RTL) + English support via next-intl |
| 📅 **Jalali Calendar** | Custom Shamsi date picker (1400–1440), disabled past dates |
| 🎨 **Glassmorphism UI** | Dark/light theme with blurred glass cards |
| 💳 **Payment Simulation** | Zarinpal sandbox with local fallback simulator |
| 📊 **Admin Excel Export** | ExcelJS-powered .xlsx with color-coded status |
| 🔐 **Role-based Auth** | Customer / Provider / Admin via Supabase Auth |
| 📱 **Fully Responsive** | Mobile-first, touch-friendly calendar & slots |
| 🗺️ **4 Service Types** | Medical · Hairdressing · Beauty & Spa · Car Repair |
| 🏙️ **10 Cities** | Tehran · Mashhad · Neyshabur · Shiraz + 6 more |

---

## 🗂 Project Structure

```
nobat-yar/
├── messages/
│   ├── en.json              # English translations
│   └── fa.json              # Persian translations (فارسی)
├── supabase/
│   ├── schema.sql           # Full PostgreSQL schema + RLS
│   └── storage.sql          # Storage bucket policies
├── src/
│   ├── app/
│   │   ├── [locale]/        # i18n route group
│   │   │   ├── layout.tsx   # Root layout (theme, intl, navbar)
│   │   │   ├── page.tsx     # Homepage
│   │   │   ├── auth/        # Login + Register
│   │   │   ├── providers/   # Provider listing + [id]/profile + [id]/book
│   │   │   ├── dashboard/   # Customer bookings
│   │   │   ├── provider/    # Provider dashboard (profile, bookings, portfolio)
│   │   │   ├── admin/       # Admin panel (all reservations, user management)
│   │   │   ├── payment/     # Simulate + Success pages
│   │   │   ├── contact/     # Contact form (stored in Supabase)
│   │   │   └── faq/         # Accordion FAQ
│   │   └── api/
│   │       ├── payment/
│   │       │   ├── initiate/route.ts  # Create payment, get Zarinpal authority
│   │       │   └── callback/route.ts  # Verify payment, update reservation
│   │       ├── export/route.ts        # Admin Excel export (ExcelJS)
│   │       └── auth/callback/route.ts # Supabase OAuth callback
│   ├── components/
│   │   ├── ui/              # Shadcn-style: Button, Input, Card, Badge, Tabs, Accordion
│   │   ├── layout/          # Navbar (mobile hamburger) + Footer
│   │   ├── home/            # Hero (Framer Motion) + SearchBar
│   │   ├── booking/         # JalaliCalendar + TimeSlots
│   │   ├── provider/        # ProviderCard + PortfolioGallery (lightbox)
│   │   └── common/          # ThemeToggle, LanguageSwitcher, StatusBadge, GlassCard
│   ├── lib/
│   │   ├── jalali.ts        # Jalali ↔ Gregorian conversions, calendar grid, time slots
│   │   ├── utils.ts         # cn(), formatCurrency(), city/service labels
│   │   ├── export.ts        # buildReservationsXlsx() with ExcelJS
│   │   ├── supabase/        # Browser client + Server client + Service-role client
│   │   └── payment/         # Zarinpal initiate + verify (with local fallback)
│   ├── hooks/useAuth.ts     # Auth state + profile hook
│   ├── types/index.ts       # All TypeScript interfaces and constants
│   └── i18n/                # next-intl routing, request config, navigation
├── middleware.ts             # Supabase session refresh + next-intl locale routing
├── tailwind.config.ts        # Glassmorphism theme, custom animations
└── next.config.mjs           # next-intl plugin, image domains
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18.17 |
| npm / pnpm | latest |
| Supabase account | free tier works |

---

### 1 · Clone & Install

```bash
git clone https://github.com/your-org/nobat-yar.git
cd nobat-yar
npm install
```

---

### 2 · Supabase Setup

#### 2a. Create a Supabase project
1. Go to [supabase.com](https://supabase.com) → **New project**
2. Choose a region close to your users (e.g., `eu-central-1` for Iran)
3. Save your **Project URL** and **anon key** (Settings → API)

#### 2b. Run the database schema
Open **Supabase Dashboard → SQL Editor** and run:

```sql
-- Paste the entire contents of supabase/schema.sql
```

This creates:
- `profiles` — extended user data, linked to `auth.users`
- `providers` — service-provider config (working hours, holidays, portfolio)
- `reservations` — booking records with Jalali date strings
- `payments` — Zarinpal authority/transaction records
- `contact_messages` — Contact Us form submissions
- All **Row Level Security (RLS)** policies
- Trigger: auto-create `profiles` row on sign-up
- Trigger: auto-update `updated_at` columns

#### 2c. Set up Storage bucket
In **SQL Editor**, run:

```sql
-- Paste the entire contents of supabase/storage.sql
```

This creates a public `portfolios` bucket with per-user upload policies.

#### 2d. Create your first Admin user
1. Sign up via the app (`/fa/auth/register`) with any email
2. In Supabase Dashboard → **Table Editor → profiles**
3. Find your row and set `role = 'admin'`

Or via SQL:
```sql
UPDATE public.profiles SET role = 'admin' WHERE id = 'your-user-uuid';
```

---

### 3 · Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```bash
cp .env.example .env.local
```

```env
# Required — from Supabase Dashboard → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...  # ⚠️ server only!

# App URL (used for payment callbacks)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Zarinpal (sandbox for dev — uses local simulator if API unreachable)
ZARINPAL_MERCHANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
ZARINPAL_SANDBOX=true
```

> **Security Note:** `SUPABASE_SERVICE_ROLE_KEY` is only used in server-side API routes  
> (`/api/payment/*`, `/api/export`). Never expose it to the browser.

---

### 4 · Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to  
[http://localhost:3000/fa](http://localhost:3000/fa) (Persian / RTL by default).

Switch to English: [http://localhost:3000/en](http://localhost:3000/en)

---

## 💳 Testing the Payment Flow

NobatYar uses **Zarinpal sandbox** with an automatic **local fallback** when the external API is unreachable (perfect for offline development):

### Local Simulator Flow

```
Customer → Booking Page
  → POST /api/payment/initiate           (creates payment record)
  → Redirect to /[locale]/payment/simulate?authority=A...&amount=500000
  → [Simulated Zarinpal UI]
     → "Pay Now" → GET /api/payment/callback?Authority=A...&Status=OK
     → Reservation status = pending, Payment status = paid
     → Redirect to /[locale]/payment/success
  
     → "Cancel"  → GET /api/payment/callback?Authority=A...&Status=NOK
     → Reservation + Payment marked cancelled/failed
     → Redirect to customer dashboard
```

### Real Zarinpal Sandbox
1. Register at [zarinpal.com](https://zarinpal.com) to get a Merchant ID
2. Set `ZARINPAL_MERCHANT_ID=your-sandbox-id` and `ZARINPAL_SANDBOX=true`
3. The app will call the real sandbox API first; local simulator only activates if that fails

### Test amounts
All bookings use a fixed amount: **500,000 Rials (50,000 Tomans)** — defined in `src/types/index.ts`:
```typescript
export const BOOKING_AMOUNT = 500000; // Rials
```

---

## 🗓 Jalali Calendar Details

The custom `JalaliCalendar` component in `src/components/booking/JalaliCalendar.tsx`:

- Converts Gregorian ↔ Jalali using [jalaali-js](https://github.com/jalaali/jalaali-js)
- Renders a 6×7 grid starting from **Saturday** (شنبه) — the Iranian week start
- **Disabled states:**
  - Past dates
  - Dates where provider `working_hours[dayName].open === false`
  - Dates listed in provider `off_days[]`
  - Dates listed in provider `holidays[]` (Jalali strings like `"1403/06/31"`)
- Supported year range: 1400–1440 (navigation via prev/next arrows)
- Persian numerals rendered via `toPersianDigits()` when locale = `'fa'`

---

## 📊 Admin Excel Export

The `/api/export` route uses **ExcelJS** to generate:

- Right-to-left worksheet when locale = `'fa'`
- Purple header row matching NobatYar brand (`#6B21A8`)
- Color-coded status columns (amber = pending, green = confirmed/paid, red = cancelled/failed)
- Auto-filter enabled on all columns
- Frozen header row for easy scrolling
- Columns: ID · Customer · Provider · Service · City · Date (Shamsi) · Time · Status · Payment · Created At

---

## 🌍 i18n / RTL

- **Default locale:** `fa` (Persian, RTL) — configured in `src/i18n/routing.ts`
- **Supported locales:** `fa`, `en`
- **Font:** Vazirmatn (Persian) loaded via Google Fonts for perfect Persian typography
- **RTL toggle:** `dir="rtl"` on `<html>` when locale = `fa`; Tailwind `start/end` logical properties used throughout
- **Numbers:** `toPersianDigits()` converts Western digits to Persian (۰-۹) in calendar, stats, currency

To add a new locale:
1. Add it to `src/i18n/routing.ts` → `locales` array
2. Create `messages/[locale].json`
3. Add font if needed

---

## 🔐 Role-Based Access

| Role | Capabilities |
|------|-------------|
| `customer` (default) | Search providers, book services, view own reservations, cancel pending |
| `provider` | Everything above + manage profile/working hours/portfolio, confirm/cancel bookings |
| `admin` | Full access: all reservations, all users, Excel export, suspend/restore users |

**RLS Policies** enforce this at the database level — even if someone bypasses the UI, Supabase rejects unauthorized queries.

---

## 📱 Responsive Breakpoints

| Breakpoint | Width | Layout |
|-----------|-------|--------|
| Mobile | < 640px | Single column, hamburger menu, card-based tables |
| Tablet | 640–1024px | 2-column grid, expanded navigation |
| Desktop | > 1024px | 3-column grid, full nav, sidebar booking summary |

---

## 🗄 Database Schema Quick Reference

```
profiles          providers           reservations        payments
─────────         ─────────           ────────────        ────────
id (FK auth)      id                  id                  id
role              profile_id (FK)     customer_id (FK)    reservation_id (FK)
full_name         service_type        provider_id (FK)    amount
phone             description         service_type        gateway
city              address             jalali_date         authority
avatar_url        working_hours       start_time          transaction_id
is_active         off_days[]          end_time            status
created_at        holidays[]          status              paid_at
updated_at        portfolio_images     description
                  is_active           payment_id (FK)
```

---

## 🎨 Design System

### Color Palette

| Mode | Primary | Accent | Background |
|------|---------|--------|-----------|
| Dark | `#6b21a8` (purple-700) | `#1e3a8a` (blue-900) | `#0f0f1a` |
| Light | `#2563eb` (blue-600) | `#7c3aed` (violet-700) | `#f0f4ff` |

### Glassmorphism Classes

```css
.glass        /* Standard glass card */
.glass-strong /* Heavier blur, used for modals */
.glass-card   /* Glass + rounded-2xl + hover lift */
```

---

## 🛠 Production Checklist

- [ ] Replace `ZARINPAL_MERCHANT_ID` with your real production Merchant ID
- [ ] Set `ZARINPAL_SANDBOX=false`
- [ ] Set a strong `NEXT_PUBLIC_APP_URL` (e.g. `https://nobat-yar.ir`)
- [ ] Enable Supabase Email confirmations (Auth → Settings)
- [ ] Configure Supabase SMTP for production emails
- [ ] Review and tighten RLS policies for your threat model
- [ ] Add rate limiting to API routes (e.g. Upstash Redis)
- [ ] Set up error monitoring (Sentry)
- [ ] Configure a CDN for Supabase Storage images
- [ ] Add `robots.txt` and sitemap
- [ ] Test all flows in both `fa` and `en` locales

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `next@14` | App Router, Server Components, API Routes |
| `@supabase/ssr` | Cookie-based auth for Next.js App Router |
| `next-intl@3` | i18n with App Router, RTL support |
| `jalaali-js` | Jalali ↔ Gregorian date conversion |
| `exceljs` | Server-side Excel generation |
| `framer-motion` | Hero section animations |
| `next-themes` | Dark/light theme with zero flash |
| `react-dropzone` | Portfolio image upload |
| `react-hot-toast` | Toast notifications |
| `lucide-react` | Icon library |
| `class-variance-authority` | Variant-based component styling |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit: `git commit -m 'feat: add your feature'`
4. Push and open a PR

---

## 📄 License

MIT — see [LICENSE](LICENSE)

---

<div align="center">
  <strong>نوبت‌یار | NobatYar</strong><br/>
  Built with ❤️ for Iran
</div>
