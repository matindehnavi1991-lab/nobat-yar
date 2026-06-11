'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useRouter } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Menu, X, CalendarDays, LogOut, User, LayoutDashboard, ShieldCheck } from 'lucide-react';
import ThemeToggle from '@/components/common/ThemeToggle';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';
import type { Profile } from '@/types';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const t       = useTranslations();
  const locale  = useLocale();
  const router  = useRouter();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile]       = useState<Profile | null>(null);
  const [scrolled, setScrolled]     = useState(false);

  // Handle scroll for glass nav background
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch logged-in user profile
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (data) setProfile(data as Profile);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setProfile(data as Profile ?? null);
      } else {
        setProfile(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    setMobileOpen(false);
  };

  const isActive = (href: string) => pathname === href;

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/providers', label: t('nav.providers') },
    { href: '/contact', label: t('nav.contact') },
    { href: '/faq', label: t('nav.faq') },
  ];

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-50 transition-all duration-300',
        scrolled ? 'glass shadow-lg py-2' : 'bg-transparent py-4',
      )}
    >
      <nav className="container mx-auto flex items-center justify-between gap-4 px-4">
        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-2 select-none group">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 group-hover:bg-primary/30 transition-colors">
            <CalendarDays className="w-5 h-5 text-primary" />
          </div>
          <span className="font-bold text-lg leading-none">
            <span className="text-foreground">
              {locale === 'fa' ? 'نوبت‌یار' : 'NobatYar'}
            </span>
          </span>
        </Link>

        {/* ── Desktop links ── */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                isActive(link.href)
                  ? 'bg-primary/15 text-primary'
                  : 'text-foreground/70 hover:text-foreground hover:bg-muted',
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* ── Right actions ── */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />

          {profile ? (
            <div className="hidden md:flex items-center gap-2">
              {/* Role-specific dashboard link */}
              {profile.role === 'admin' && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    {t('nav.adminPanel')}
                  </Button>
                </Link>
              )}
              {profile.role === 'provider' && (
                <Link href="/provider/dashboard">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    {t('nav.providerPanel')}
                  </Button>
                </Link>
              )}
              {profile.role === 'customer' && (
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="w-4 h-4" />
                    {t('nav.myBookings')}
                  </Button>
                </Link>
              )}
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="w-4 h-4" />
                {t('nav.logout')}
              </Button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">{t('nav.login')}</Button>
              </Link>
              <Link href="/auth/register">
                <Button size="sm">{t('nav.register')}</Button>
              </Link>
            </div>
          )}

          {/* Hamburger button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? t('nav.menuClose') : t('nav.menuOpen')}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div className="md:hidden glass border-t border-border/50 animate-fade-in">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                  isActive(link.href)
                    ? 'bg-primary/15 text-primary'
                    : 'hover:bg-muted',
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="border-t border-border/50 mt-2 pt-3 flex flex-col gap-2">
              {profile ? (
                <>
                  {profile.role === 'admin' && (
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start gap-2">
                        <ShieldCheck className="w-4 h-4" /> {t('nav.adminPanel')}
                      </Button>
                    </Link>
                  )}
                  {profile.role === 'provider' && (
                    <Link href="/provider/dashboard" onClick={() => setMobileOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start gap-2">
                        <LayoutDashboard className="w-4 h-4" /> {t('nav.providerPanel')}
                      </Button>
                    </Link>
                  )}
                  {profile.role === 'customer' && (
                    <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start gap-2">
                        <User className="w-4 h-4" /> {t('nav.myBookings')}
                      </Button>
                    </Link>
                  )}
                  <Button variant="outline" onClick={handleLogout} className="w-full gap-2">
                    <LogOut className="w-4 h-4" /> {t('nav.logout')}
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">{t('nav.login')}</Button>
                  </Link>
                  <Link href="/auth/register" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">{t('nav.register')}</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
