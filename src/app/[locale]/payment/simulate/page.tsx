'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { CalendarDays, Lock, CreditCard, ShieldCheck } from 'lucide-react';

export default function PaymentSimulatePage() {
  const t          = useTranslations('payment');
  const locale     = useLocale();
  const params     = useSearchParams();
  const isRtl      = locale === 'fa';

  const authority = params.get('authority') ?? '';
  const amount    = Number(params.get('amount') ?? 500000);
  const callback  = params.get('callback') ?? '';

  const [processing, setProcessing] = useState(false);

  const handlePay = (success: boolean) => {
    setProcessing(true);
    const sep    = callback.includes('?') ? '&' : '?';
    const status = success ? 'OK' : 'NOK';
    window.location.href = `${callback}${sep}Authority=${authority}&Status=${status}`;
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      {/* Orbs */}
      <div className="fixed top-1/4 left-1/3 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/3 right-1/4 w-80 h-80 bg-blue-800/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm animate-slide-up">
        <div className="glass rounded-3xl overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/70 to-blue-700/60 p-6 text-white text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CalendarDays className="w-6 h-6 opacity-80" />
              <span className="font-bold text-lg">NobatYar</span>
            </div>
            <p className="text-white/70 text-sm">{t('simulate')}</p>
          </div>

          <div className="p-6">
            {/* Amount */}
            <div className="glass rounded-2xl p-5 text-center mb-6">
              <p className="text-sm text-muted-foreground mb-1">{t('amount')}</p>
              <p className="text-3xl font-extrabold text-primary">
                {formatCurrency(amount, locale)}
              </p>
            </div>

            {/* Fake card form */}
            <div className="space-y-3 mb-6">
              <div className="relative">
                <CreditCard className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  defaultValue="6037 9919 0000 0000"
                  readOnly
                  className="w-full h-11 ps-10 pe-4 rounded-xl border border-input bg-muted/50 text-sm font-mono tracking-widest cursor-not-allowed"
                  dir="ltr"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  defaultValue="06/28"
                  readOnly
                  className="h-11 px-4 rounded-xl border border-input bg-muted/50 text-sm font-mono text-center cursor-not-allowed"
                  dir="ltr"
                />
                <input
                  type="text"
                  defaultValue="•••"
                  readOnly
                  className="h-11 px-4 rounded-xl border border-input bg-muted/50 text-sm font-mono text-center cursor-not-allowed"
                />
              </div>
            </div>

            {/* Security notice */}
            <div className="flex items-center gap-2 mb-6 text-xs text-muted-foreground">
              <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              {isRtl
                ? 'این یک صفحه پرداخت شبیه‌سازی‌شده است. هیچ اطلاعات واقعی‌ای ارسال نمی‌شود.'
                : 'This is a simulated payment page. No real data is transmitted.'}
            </div>

            {/* Buttons */}
            <div className="space-y-3">
              <Button
                className="w-full gap-2"
                size="lg"
                loading={processing}
                onClick={() => handlePay(true)}
              >
                {processing ? t('processing') : t('payNow')}
              </Button>
              <Button
                variant="outline"
                className="w-full border-destructive/40 text-destructive hover:bg-destructive/10"
                disabled={processing}
                onClick={() => handlePay(false)}
              >
                {t('cancel')}
              </Button>
            </div>

            {/* Authority */}
            <p className="mt-4 text-center text-xs text-muted-foreground font-mono">
              REF: {authority}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
