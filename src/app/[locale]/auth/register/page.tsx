'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CalendarDays, Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { CITIES } from '@/types';
import { getCityLabel } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const t      = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    role: 'customer' as 'customer' | 'provider',
    password: '',
    confirmPassword: '',
  });
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState<Record<string, string>>({});

  const update = (k: string, v: string) => setFormData((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.fullName) e.fullName = t('errors.required');
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.email = t('errors.emailInvalid');
    if (formData.password.length < 8) e.password = t('errors.passwordShort');
    if (formData.password !== formData.confirmPassword) e.confirmPassword = t('errors.passwordMismatch');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName,
          role: formData.role,
        },
        emailRedirectTo: `${window.location.origin}/${locale}/auth/callback`,
      },
    });

    if (error) {
      toast.error(t('errors.registerFailed'));
      setLoading(false);
      return;
    }

    // Update profile with additional fields
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('profiles').upsert({
        id: user.id,
        role: formData.role,
        full_name: formData.fullName,
        phone: formData.phone,
        city: formData.city,
      });

      // If provider, create empty provider record
      if (formData.role === 'provider') {
        await supabase.from('providers').insert({
          profile_id: user.id,
          service_type: 'medical', // default, they'll update in dashboard
        });
      }
    }

    toast.success(locale === 'fa' ? 'ثبت‌نام موفق!' : 'Registration successful!');
    if (formData.role === 'provider') router.push('/provider/dashboard');
    else router.push('/dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 py-12 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="fixed top-1/4 right-1/3 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/3 left-1/4 w-80 h-80 bg-blue-800/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md animate-slide-up">
        <div className="glass rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 mb-4">
              <CalendarDays className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl font-extrabold">{t('registerTitle')}</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div className="space-y-2">
              <Label>{t('role')}</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['customer', 'provider'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => update('role', role)}
                    className={`py-3 px-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
                      formData.role === role
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-border hover:border-primary/50 text-muted-foreground'
                    }`}
                  >
                    {role === 'customer' ? t('roleCustomer') : t('roleProvider')}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="fullName">{t('fullName')}</Label>
              <div className="relative">
                <User className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder={locale === 'fa' ? 'نام و نام خانوادگی' : 'Full name'}
                  className="ps-10"
                />
              </div>
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">{t('email')}</Label>
              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  className="ps-10"
                  dir="ltr"
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">{t('phone')}</Label>
              <div className="relative">
                <Phone className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder={locale === 'fa' ? '09123456789' : '+98 912 345 6789'}
                  className="ps-10"
                  dir="ltr"
                />
              </div>
            </div>

            {/* City */}
            <div className="space-y-2">
              <Label htmlFor="city">{t('city')}</Label>
              <select
                id="city"
                value={formData.city}
                onChange={(e) => update('city', e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-input bg-background/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/60 backdrop-blur-sm"
              >
                <option value="">{locale === 'fa' ? 'شهر را انتخاب کنید' : 'Select city'}</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>{getCityLabel(c, locale)}</option>
                ))}
              </select>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">{t('password')}</Label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => update('password', e.target.value)}
                  placeholder="Min. 8 characters"
                  className="ps-10 pe-10"
                  dir="ltr"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('confirmPassword')}</Label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="confirmPassword"
                  type={showPwd ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => update('confirmPassword', e.target.value)}
                  placeholder="••••••••"
                  className="ps-10"
                  dir="ltr"
                />
              </div>
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
            </div>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {t('registerButton')}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm">
            <Link href="/auth/login" className="text-primary hover:underline font-medium">
              {t('switchToLogin')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
