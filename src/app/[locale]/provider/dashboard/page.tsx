'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import StatusBadge from '@/components/common/StatusBadge';
import { createClient } from '@/lib/supabase/client';
import { getServiceLabel, SERVICE_LABELS_FA, SERVICE_LABELS_EN, CITIES, getCityLabel } from '@/lib/utils';
import { jalaliDateLabel } from '@/lib/jalali';
import { SERVICE_TYPES, DAY_NAMES, DEFAULT_WORKING_HOURS } from '@/types';
import type { Provider, Profile, Reservation, WorkingHours, DayName, ServiceType } from '@/types';
import { CalendarDays, Clock, CheckCircle, XCircle, Upload, Trash2, Settings, List, Image } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

const DAY_LABELS_FA: Record<DayName, string> = {
  saturday:'شنبه', sunday:'یک‌شنبه', monday:'دوشنبه',
  tuesday:'سه‌شنبه', wednesday:'چهارشنبه', thursday:'پنج‌شنبه', friday:'جمعه',
};
const DAY_LABELS_EN: Record<DayName, string> = {
  saturday:'Saturday', sunday:'Sunday', monday:'Monday',
  tuesday:'Tuesday', wednesday:'Wednesday', thursday:'Thursday', friday:'Friday',
};

export default function ProviderDashboard() {
  const t      = useTranslations('providerDash');
  const locale = useLocale();
  const router = useRouter();
  const isRtl  = locale === 'fa';

  const [profile,      setProfile]      = useState<Profile | null>(null);
  const [provider,     setProvider]     = useState<Provider | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [uploading,    setUploading]    = useState(false);
  const [resFilter,    setResFilter]    = useState<'all'|'pending'|'confirmed'|'cancelled'>('all');

  // Working hours local state
  const [workingHours,  setWorkingHours]  = useState<WorkingHours>(DEFAULT_WORKING_HOURS);
  const [holidays,      setHolidays]      = useState<string[]>([]);
  const [holidayInput,  setHolidayInput]  = useState('');
  const [serviceType,   setServiceType]   = useState<ServiceType>('medical');
  const [description,   setDescription]   = useState('');
  const [address,       setAddress]       = useState('');
  const [city,          setCity]          = useState('');
  const [portfolioImgs, setPortfolioImgs] = useState<{ url: string; caption: string }[]>([]);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/auth/login'); return; }

    const [{ data: prof }, { data: prov }, { data: res }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('providers').select('*').eq('profile_id', user.id).single(),
      supabase.from('reservations')
        .select('*, profiles(*)')
        .eq('provider_id', (await supabase.from('providers').select('id').eq('profile_id', user.id).single()).data?.id ?? '')
        .order('created_at', { ascending: false }),
    ]);

    setProfile(prof as Profile);
    if (prov) {
      const p = prov as Provider;
      setProvider(p);
      setWorkingHours(p.working_hours ?? DEFAULT_WORKING_HOURS);
      setHolidays(p.holidays ?? []);
      setServiceType(p.service_type);
      setDescription(p.description ?? '');
      setAddress(p.address ?? '');
      setPortfolioImgs(p.portfolio_images ?? []);
      setCity(prof?.city ?? '');
    }
    setReservations((res ?? []) as Reservation[]);
    setLoading(false);
  }, [router]);

  useEffect(() => { load(); }, [load]);

  // Portfolio dropzone
  const onDrop = useCallback(async (files: File[]) => {
    if (!profile) return;
    setUploading(true);
    const supabase = createClient();
    const newImages = [...portfolioImgs];

    for (const file of files.slice(0, 10 - newImages.length)) {
      const path = `${profile.id}/${Date.now()}-${file.name}`;
      const { data, error } = await supabase.storage
        .from('portfolios')
        .upload(path, file, { upsert: true });

      if (!error && data) {
        const { data: { publicUrl } } = supabase.storage
          .from('portfolios')
          .getPublicUrl(data.path);
        newImages.push({ url: publicUrl, caption: '' });
      }
    }
    setPortfolioImgs(newImages);
    setUploading(false);
    toast.success(isRtl ? 'تصاویر آپلود شدند' : 'Images uploaded');
  }, [profile, portfolioImgs, isRtl]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 10,
    disabled: uploading || portfolioImgs.length >= 10,
  });

  const removeImage = (idx: number) => {
    setPortfolioImgs((prev) => prev.filter((_, i) => i !== idx));
  };

  const saveProfile = async () => {
    if (!provider || !profile) return;
    setSaving(true);
    const supabase = createClient();

    await supabase.from('profiles').update({ city }).eq('id', profile.id);
    await supabase.from('providers').update({
      service_type:     serviceType,
      description,
      address,
      working_hours:    workingHours,
      holidays,
      portfolio_images: portfolioImgs,
    }).eq('id', provider.id);

    toast.success(t('saved'));
    setSaving(false);
  };

  const handleReservationAction = async (resId: string, action: 'confirmed' | 'cancelled') => {
    const supabase = createClient();
    await supabase.from('reservations').update({ status: action }).eq('id', resId);
    toast.success(action === 'confirmed'
      ? (isRtl ? 'رزرو تأیید شد' : 'Booking confirmed')
      : (isRtl ? 'رزرو لغو شد' : 'Booking cancelled'));
    load();
  };

  const addHoliday = () => {
    const val = holidayInput.trim();
    if (!val || holidays.includes(val)) return;
    setHolidays((h) => [...h, val]);
    setHolidayInput('');
  };

  const filteredRes = resFilter === 'all'
    ? reservations
    : reservations.filter((r) => r.status === resFilter);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const dayLabels = isRtl ? DAY_LABELS_FA : DAY_LABELS_EN;

  return (
    <div className="min-h-[calc(100vh-64px)] py-12 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-extrabold mb-8">{t('title')}</h1>

        <Tabs defaultValue="reservations">
          <TabsList className="mb-8 flex-wrap h-auto gap-1">
            <TabsTrigger value="reservations" className="gap-2"><List className="w-4 h-4" />{t('reservations')}</TabsTrigger>
            <TabsTrigger value="profile" className="gap-2"><Settings className="w-4 h-4" />{t('profile')}</TabsTrigger>
            <TabsTrigger value="portfolio" className="gap-2"><Image className="w-4 h-4" />{t('uploadImages')}</TabsTrigger>
          </TabsList>

          {/* ── RESERVATIONS ── */}
          <TabsContent value="reservations">
            <div className="flex flex-wrap gap-2 mb-6">
              {(['all','pending','confirmed','cancelled'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setResFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                    resFilter === f ? 'bg-primary text-white border-primary' : 'border-border hover:bg-muted'
                  }`}
                >
                  {f === 'all' ? (isRtl ? 'همه' : 'All') : f}
                </button>
              ))}
            </div>

            {filteredRes.length === 0 ? (
              <div className="glass-card text-center py-16 text-muted-foreground">
                <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-30" />
                {t('noReservations')}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRes.map((res) => (
                  <div key={res.id} className="glass-card flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                        <h3 className="font-bold">
                          {res.profiles?.full_name ?? res.customer_id.slice(0,8)}
                        </h3>
                        <StatusBadge status={res.status} />
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="w-3.5 h-3.5 text-primary/70" />
                          {jalaliDateLabel(res.jalali_date, locale)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-primary/70" />
                          {res.start_time} – {res.end_time}
                        </span>
                      </div>
                      {res.description && (
                        <p className="mt-2 text-sm text-muted-foreground italic line-clamp-2">{res.description}</p>
                      )}
                    </div>
                    {res.status === 'pending' && (
                      <div className="flex gap-2 shrink-0 self-end sm:self-center">
                        <Button
                          size="sm"
                          className="gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => handleReservationAction(res.id, 'confirmed')}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          {t('confirm')}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
                          onClick={() => handleReservationAction(res.id, 'cancelled')}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {t('cancel')}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ── PROFILE ── */}
          <TabsContent value="profile">
            <div className="glass-card">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Service type */}
                <div className="space-y-2">
                  <Label>{isRtl ? 'نوع خدمت' : 'Service Type'}</Label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as ServiceType)}
                    className="w-full h-11 px-4 rounded-xl border border-input bg-background/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/60"
                  >
                    {SERVICE_TYPES.map((s) => (
                      <option key={s} value={s}>{getServiceLabel(s, locale)}</option>
                    ))}
                  </select>
                </div>

                {/* City */}
                <div className="space-y-2">
                  <Label>{isRtl ? 'شهر' : 'City'}</Label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border border-input bg-background/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/60"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{getCityLabel(c, locale)}</option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div className="space-y-2 md:col-span-2">
                  <Label>{isRtl ? 'توضیحات' : 'Description'}</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={isRtl ? 'درباره خودتان بنویسید…' : 'About your services…'}
                    rows={3}
                  />
                </div>

                {/* Address */}
                <div className="space-y-2 md:col-span-2">
                  <Label>{isRtl ? 'آدرس' : 'Address'}</Label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={isRtl ? 'آدرس دقیق محل کار' : 'Exact work address'}
                  />
                </div>
              </div>

              {/* Working Hours */}
              <div className="mt-8">
                <h3 className="font-bold text-lg mb-4">{t('workingHoursTitle')}</h3>
                <div className="space-y-3">
                  {DAY_NAMES.map((day) => {
                    const h = workingHours[day] ?? { open: false, start: '', end: '' };
                    return (
                      <div key={day} className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2 w-28 shrink-0">
                          <input
                            type="checkbox"
                            checked={h.open}
                            onChange={(e) => setWorkingHours((wh) => ({
                              ...wh, [day]: { ...h, open: e.target.checked }
                            }))}
                            className="w-4 h-4 accent-primary"
                          />
                          <span className="text-sm font-medium">{dayLabels[day]}</span>
                        </div>
                        {h.open && (
                          <>
                            <Input
                              type="time"
                              value={h.start}
                              onChange={(e) => setWorkingHours((wh) => ({
                                ...wh, [day]: { ...h, start: e.target.value }
                              }))}
                              className="w-32"
                              dir="ltr"
                            />
                            <span className="text-muted-foreground text-sm">–</span>
                            <Input
                              type="time"
                              value={h.end}
                              onChange={(e) => setWorkingHours((wh) => ({
                                ...wh, [day]: { ...h, end: e.target.value }
                              }))}
                              className="w-32"
                              dir="ltr"
                            />
                          </>
                        )}
                        {!h.open && (
                          <span className="text-sm text-muted-foreground">{isRtl ? 'بسته' : 'Closed'}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Holidays */}
              <div className="mt-8">
                <h3 className="font-bold text-lg mb-4">{t('holidaysTitle')}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {isRtl
                    ? 'تاریخ‌های تعطیلی خاص را به فرمت ۱۴۰۳/۰۵/۱۵ وارد کنید'
                    : 'Enter special holiday dates in format 1403/05/15'}
                </p>
                <div className="flex gap-2 mb-3">
                  <Input
                    value={holidayInput}
                    onChange={(e) => setHolidayInput(e.target.value)}
                    placeholder="1403/06/31"
                    dir="ltr"
                    className="max-w-xs"
                    onKeyDown={(e) => e.key === 'Enter' && addHoliday()}
                  />
                  <Button variant="outline" onClick={addHoliday} type="button">
                    {isRtl ? 'افزودن' : 'Add'}
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {holidays.map((h) => (
                    <span key={h} className="glass px-3 py-1 rounded-full text-sm border border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center gap-2">
                      {h}
                      <button onClick={() => setHolidays((hs) => hs.filter((d) => d !== h))}
                        className="hover:text-red-500 transition-colors">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <Button onClick={saveProfile} loading={saving} size="lg" className="gap-2">
                  {t('save')}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* ── PORTFOLIO ── */}
          <TabsContent value="portfolio">
            <div className="glass-card">
              <h3 className="font-bold text-lg mb-2">{t('uploadImages')}</h3>
              <p className="text-sm text-muted-foreground mb-5">{t('maxImages')}</p>

              {/* Dropzone */}
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 mb-6
                  ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50 hover:bg-muted/30'}`}
              >
                <input {...getInputProps()} />
                {uploading ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <p className="text-sm text-muted-foreground">{isRtl ? 'در حال آپلود…' : 'Uploading…'}</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <Upload className="w-10 h-10 text-muted-foreground/50" />
                    <p className="text-muted-foreground">{t('dragDrop')}</p>
                    <p className="text-xs text-muted-foreground/60">JPG, PNG, WEBP</p>
                  </div>
                )}
              </div>

              {/* Image grid */}
              {portfolioImgs.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {portfolioImgs.map((img, i) => (
                    <div key={i} className="relative group">
                      <div className="aspect-square rounded-xl overflow-hidden glass border border-border/40">
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                      </div>
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute top-1.5 end-1.5 p-1.5 rounded-lg bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <Button onClick={saveProfile} loading={saving} size="lg">{t('save')}</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
