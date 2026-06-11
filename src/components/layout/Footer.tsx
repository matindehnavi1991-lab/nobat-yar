import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CalendarDays, Heart } from 'lucide-react';

export default function Footer() {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <footer className="border-t border-border/50 mt-auto">
      <div className="glass py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-primary/20 border border-primary/30">
                  <CalendarDays className="w-4 h-4 text-primary" />
                </div>
                <span className="font-bold text-foreground">
                  {locale === 'fa' ? 'نوبت‌یار' : 'NobatYar'}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {locale === 'fa'
                  ? 'پلتفرم رزرو نوبت هوشمند برای خدمات پزشکی، زیبایی، پیرایش و تعمیرات'
                  : 'Smart appointment booking for medical, beauty, barber & auto-repair services.'}
              </p>
            </div>

            {/* Quick links */}
            <div>
              <h4 className="font-semibold mb-3 text-foreground">
                {locale === 'fa' ? 'دسترسی سریع' : 'Quick Links'}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[
                  { href: '/providers', label: locale === 'fa' ? 'خدمات‌دهندگان' : 'Providers' },
                  { href: '/contact',   label: locale === 'fa' ? 'تماس با ما' : 'Contact Us' },
                  { href: '/faq',       label: locale === 'fa' ? 'سوالات متداول' : 'FAQ' },
                  { href: '/auth/register', label: locale === 'fa' ? 'ثبت‌نام' : 'Sign Up' },
                ].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-primary transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-3 text-foreground">
                {t('contact.title')}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>{t('contact.address')}</li>
                <li dir="ltr" className={locale === 'fa' ? 'text-right' : ''}>
                  {t('contact.phone')}
                </li>
                <li>{t('contact.email_label')}</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border/40 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              {locale === 'fa'
                ? '© ۱۴۰۳ نوبت‌یار — تمام حقوق محفوظ است'
                : '© 2024 NobatYar — All rights reserved'}
            </span>
            <span className="flex items-center gap-1">
              {locale === 'fa' ? 'ساخته شده با' : 'Built with'}
              <Heart className="w-3 h-3 text-primary fill-primary" />
              {locale === 'fa' ? 'برای ایران' : 'for Iran'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
