import { useTranslations, useLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import Hero from '@/components/home/Hero';
import SearchBar from '@/components/home/SearchBar';
import ProviderCard from '@/components/provider/ProviderCard';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Provider } from '@/types';

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale });

  // Fetch featured providers (latest 6 active)
  const supabase = await createClient();
  const { data: providers } = await supabase
    .from('providers')
    .select('*, profiles(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(6);

  const isRtl = locale === 'fa';
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <>
      {/* Hero */}
      <Hero />

      {/* Search section */}
      <section className="py-12 bg-gradient-noble-light dark:bg-gradient-noble-dark">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">
              {locale === 'fa' ? 'جستجوی خدمات‌دهنده' : 'Find a Provider'}
            </h2>
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Featured providers */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-extrabold mb-2">
                {locale === 'fa' ? 'خدمات‌دهندگان برگزیده' : 'Featured Providers'}
              </h2>
              <p className="text-muted-foreground">
                {locale === 'fa'
                  ? 'بهترین متخصصان تأییدشده در شهرهای مختلف'
                  : 'Top verified professionals across the country'}
              </p>
            </div>
            <Link href="/providers">
              <Button variant="outline" className="gap-2 hidden sm:flex">
                {locale === 'fa' ? 'مشاهده همه' : 'View All'}
                <Arrow className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {providers && providers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(providers as Provider[]).map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>
          ) : (
            <div className="glass rounded-2xl p-12 text-center text-muted-foreground">
              {locale === 'fa'
                ? 'هنوز هیچ خدمات‌دهنده‌ای ثبت‌نام نکرده است.'
                : 'No providers registered yet.'}
            </div>
          )}

          <div className="flex justify-center mt-8 sm:hidden">
            <Link href="/providers">
              <Button variant="outline" className="gap-2">
                {locale === 'fa' ? 'مشاهده همه' : 'View All'}
                <Arrow className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Service types */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-center mb-10">
            {locale === 'fa' ? 'دسته‌های خدماتی' : 'Service Categories'}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { key: 'medical',      icon: '🏥', fa: 'پزشکی',            en: 'Medical' },
              { key: 'hairdressing', icon: '✂️', fa: 'پیرایش',           en: 'Hairdressing' },
              { key: 'beauty',       icon: '💆', fa: 'زیبایی و اسپا',    en: 'Beauty & Spa' },
              { key: 'car_repair',   icon: '🔧', fa: 'تعمیرات خودرو',    en: 'Car Repair' },
            ].map((cat) => (
              <Link
                key={cat.key}
                href={`/providers?service=${cat.key}`}
                className="glass-card text-center py-8 group hover:border-primary/40"
              >
                <div className="text-5xl mb-3 group-hover:scale-110 transition-transform duration-300">
                  {cat.icon}
                </div>
                <div className="font-semibold text-sm group-hover:text-primary transition-colors">
                  {locale === 'fa' ? cat.fa : cat.en}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 hero-bg">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            {locale === 'fa' ? 'خدمات‌دهنده هستید؟' : 'Are you a service provider?'}
          </h2>
          <p className="text-white/70 mb-8 max-w-xl mx-auto">
            {locale === 'fa'
              ? 'در نوبت‌یار ثبت‌نام کنید و پروفایل حرفه‌ای خود را بسازید.'
              : 'Join NobatYar and build your professional profile to reach more customers.'}
          </p>
          <Link href="/auth/register">
            <Button size="xl" variant="glass" className="border-white/20 text-white hover:bg-white/15">
              {locale === 'fa' ? 'شروع رایگان' : 'Get Started Free'}
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
