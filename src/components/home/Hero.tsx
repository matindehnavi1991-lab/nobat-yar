'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, CalendarDays, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const STATS = [
  { key: 'providers', value: '۲۴۰+', valueEn: '240+' },
  { key: 'bookings',  value: '۱۸,۰۰۰+', valueEn: '18,000+' },
  { key: 'cities',    value: '۱۰', valueEn: '10' },
  { key: 'satisfaction', value: '۹۸٪', valueEn: '98%' },
];

export default function Hero() {
  const t      = useTranslations('hero');
  const locale = useLocale();
  const isRtl  = locale === 'fa';
  const Arrow  = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="hero-bg relative min-h-[90vh] flex items-center pt-20 pb-16 overflow-hidden">
      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-900/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-800/10 rounded-full blur-2xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 text-primary text-sm font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            {t('badge')}
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6"
          >
            <span className="text-white">{t('title')} </span>
            <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-blue-400 bg-clip-text text-transparent">
              {t('titleHighlight')}
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            {t('subtitle')}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link href="/providers">
              <Button size="xl" className="group min-w-[200px] gap-3">
                <CalendarDays className="w-5 h-5" />
                {t('cta')}
                <Arrow className="w-4 h-4 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="xl" variant="glass" className="min-w-[200px] border-white/20 text-white hover:bg-white/10">
                {t('ctaSecondary')}
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mt-20"
        >
          {STATS.map((stat) => (
            <div
              key={stat.key}
              className="glass rounded-2xl p-4 md:p-5 text-center border border-white/10"
            >
              <div className="text-2xl md:text-3xl font-extrabold text-white mb-1">
                {isRtl ? stat.value : stat.valueEn}
              </div>
              <div className="text-xs md:text-sm text-white/60">
                {t(`stats.${stat.key}`)}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
