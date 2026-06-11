import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { CheckCircle2, CalendarDays, Home } from 'lucide-react';

interface SuccessPageProps {
  params: { locale: string };
  searchParams: { ref?: string; reservation?: string };
}

export default async function PaymentSuccessPage({ params: { locale }, searchParams }: SuccessPageProps) {
  const t = await getTranslations({ locale, namespace: 'payment' });
  const isRtl = locale === 'fa';

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="fixed top-1/4 left-1/3 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/3 right-1/4 w-80 h-80 bg-blue-800/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md animate-slide-up">
        <div className="glass rounded-3xl p-8 shadow-2xl text-center">
          {/* Success icon */}
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 mx-auto mb-6 animate-fade-in">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>

          <h1 className="text-2xl font-extrabold mb-2 text-emerald-600 dark:text-emerald-400">
            {t('success')}
          </h1>
          <p className="text-muted-foreground mb-6">
            {isRtl
              ? 'رزرو شما با موفقیت ثبت شد و در انتظار تأیید خدمات‌دهنده است.'
              : 'Your booking has been recorded and is awaiting provider confirmation.'}
          </p>

          {/* Receipt */}
          <div className="glass rounded-2xl p-5 text-start space-y-3 mb-6">
            <h2 className="font-bold text-center mb-3">{t('receiptTitle')}</h2>
            {searchParams.ref && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('transactionId')}</span>
                <span className="font-mono font-bold text-primary">{searchParams.ref}</span>
              </div>
            )}
            {searchParams.reservation && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {isRtl ? 'شناسه رزرو' : 'Booking ID'}
                </span>
                <span className="font-mono text-xs">
                  {searchParams.reservation.slice(0, 8).toUpperCase()}
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {isRtl ? 'وضعیت' : 'Status'}
              </span>
              <span className="badge-pending">
                {isRtl ? 'در انتظار تأیید' : 'Pending Confirmation'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link href="/dashboard">
              <Button className="w-full gap-2">
                <CalendarDays className="w-4 h-4" />
                {t('viewBooking')}
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full gap-2">
                <Home className="w-4 h-4" />
                {t('returnHome')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
