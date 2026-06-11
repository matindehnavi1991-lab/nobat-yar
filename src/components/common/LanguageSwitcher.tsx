'use client';
import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export default function LanguageSwitcher() {
  const locale   = useLocale();
  const router   = useRouter();
  const pathname = usePathname();

  const toggle = () => {
    const next = locale === 'fa' ? 'en' : 'fa';
    router.replace(pathname, { locale: next });
  };

  return (
    <button
      onClick={toggle}
      className={cn(
        'h-9 px-3 rounded-xl text-xs font-bold',
        'glass border border-border/50 text-foreground/70',
        'hover:text-foreground hover:bg-muted transition-all duration-200',
      )}
      aria-label="Switch language"
    >
      {locale === 'fa' ? 'EN' : 'FA'}
    </button>
  );
}
