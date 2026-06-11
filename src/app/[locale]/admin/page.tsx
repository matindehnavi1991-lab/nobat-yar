'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import StatusBadge from '@/components/common/StatusBadge';
import { createClient } from '@/lib/supabase/client';
import { getServiceLabel, getCityLabel, SERVICE_TYPES, CITIES } from '@/lib/utils';
import { jalaliDateLabel } from '@/lib/jalali';
import { SERVICE_TYPES as SVC_TYPES } from '@/types';
import type { Reservation, ReservationStatus, ServiceType, Profile } from '@/types';
import {
  Download, RefreshCw, Search, Filter, Users, CalendarDays,
  CheckCircle, XCircle, Clock, ShieldCheck, Trash2, Ban,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const t      = useTranslations('admin');
  const locale = useLocale();
  const router = useRouter();
  const isRtl  = locale === 'fa';

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [users,        setUsers]        = useState<Profile[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [exporting,    setExporting]    = useState(false);

  // Filters
  const [statusF,  setStatusF]  = useState<ReservationStatus | 'all'>('all');
  const [cityF,    setCityF]    = useState('');
  const [serviceF, setServiceF] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo,   setDateTo]   = useState('');
  const [searchQ,  setSearchQ]  = useState('');

  const loadData = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/auth/login'); return; }

    // Verify admin
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') { router.push('/'); return; }

    const [{ data: res }, { data: usr }] = await Promise.all([
      supabase
        .from('reservations')
        .select('*, profiles(*), providers(*, profiles(*)), payments(*)')
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    setReservations((res ?? []) as Reservation[]);
    setUsers((usr ?? []) as Profile[]);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const filtered = reservations.filter((r) => {
    if (statusF !== 'all' && r.status !== statusF) return false;
    if (cityF && r.providers?.profiles?.city !== cityF) return false;
    if (serviceF && r.service_type !== serviceF) return false;
    if (dateFrom && r.jalali_date < dateFrom) return false;
    if (dateTo   && r.jalali_date > dateTo)   return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      const custName = r.profiles?.full_name?.toLowerCase() ?? '';
      const provName = r.providers?.profiles?.full_name?.toLowerCase() ?? '';
      if (!custName.includes(q) && !provName.includes(q) && !r.id.includes(q)) return false;
    }
    return true;
  });

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationIds: filtered.map((r) => r.id), locale }),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `nobat-yar-reservations-${Date.now()}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(isRtl ? 'خطا در دریافت فایل' : 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const handleSuspend = async (userId: string, active: boolean) => {
    const supabase = createClient();
    await supabase.from('profiles').update({ is_active: !active }).eq('id', userId);
    toast.success(isRtl
      ? (!active ? 'کاربر فعال شد' : 'کاربر تعلیق شد')
      : (!active ? 'User restored' : 'User suspended'));
    loadData();
  };

  // Stats
  const totalPending   = reservations.filter((r) => r.status === 'pending').length;
  const totalConfirmed = reservations.filter((r) => r.status === 'confirmed').length;
  const totalCancelled = reservations.filter((r) => r.status === 'cancelled').length;
  const totalProviders = users.filter((u) => u.role === 'provider').length;
  const totalCustomers = users.filter((u) => u.role === 'customer').length;

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] py-10 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/15 border border-primary/30">
              <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-3xl font-extrabold">{t('title')}</h1>
          </div>
          <Button variant="outline" size="sm" onClick={loadData} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            {isRtl ? 'بروزرسانی' : 'Refresh'}
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { icon: CalendarDays,  label: isRtl ? 'کل رزروها' : 'Total',      value: reservations.length, color: 'text-primary' },
            { icon: Clock,         label: isRtl ? 'در انتظار' : 'Pending',    value: totalPending,   color: 'text-amber-500' },
            { icon: CheckCircle,   label: isRtl ? 'تأیید شده' : 'Confirmed', value: totalConfirmed, color: 'text-emerald-500' },
            { icon: Users,         label: isRtl ? 'مشتریان' : 'Customers',   value: totalCustomers, color: 'text-blue-500' },
            { icon: ShieldCheck,   label: isRtl ? 'خدمات‌دهندگان' : 'Providers', value: totalProviders, color: 'text-violet-500' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass-card flex items-center gap-3 p-4">
              <Icon className={`w-8 h-8 ${color} shrink-0`} />
              <div>
                <div className="text-2xl font-extrabold">{value}</div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            </div>
          ))}
        </div>

        <Tabs defaultValue="reservations">
          <TabsList className="mb-6">
            <TabsTrigger value="reservations">{t('allReservations')}</TabsTrigger>
            <TabsTrigger value="users">{t('users')}</TabsTrigger>
          </TabsList>

          {/* ── RESERVATIONS TAB ── */}
          <TabsContent value="reservations">
            {/* Filters */}
            <div className="glass-card mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-4 h-4 text-primary" />
                <h3 className="font-semibold">{t('filters')}</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* Search */}
                <div className="relative col-span-2 md:col-span-3 lg:col-span-2">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    placeholder={isRtl ? 'جستجو…' : 'Search…'}
                    className="ps-9"
                  />
                </div>
                {/* Status */}
                <select
                  value={statusF}
                  onChange={(e) => setStatusF(e.target.value as typeof statusF)}
                  className="h-11 px-3 rounded-xl border border-input bg-background/80 text-sm"
                >
                  <option value="all">{isRtl ? 'همه وضعیت‌ها' : 'All Statuses'}</option>
                  <option value="pending">{isRtl ? 'در انتظار' : 'Pending'}</option>
                  <option value="confirmed">{isRtl ? 'تأیید شده' : 'Confirmed'}</option>
                  <option value="cancelled">{isRtl ? 'لغو شده' : 'Cancelled'}</option>
                </select>
                {/* Service */}
                <select
                  value={serviceF}
                  onChange={(e) => setServiceF(e.target.value)}
                  className="h-11 px-3 rounded-xl border border-input bg-background/80 text-sm"
                >
                  <option value="">{isRtl ? 'همه خدمات' : 'All Services'}</option>
                  {SVC_TYPES.map((s) => <option key={s} value={s}>{getServiceLabel(s, locale)}</option>)}
                </select>
                {/* City */}
                <select
                  value={cityF}
                  onChange={(e) => setCityF(e.target.value)}
                  className="h-11 px-3 rounded-xl border border-input bg-background/80 text-sm"
                >
                  <option value="">{isRtl ? 'همه شهرها' : 'All Cities'}</option>
                  {CITIES.map((c) => <option key={c} value={c}>{getCityLabel(c, locale)}</option>)}
                </select>
                {/* Export */}
                <Button onClick={handleExport} loading={exporting} variant="outline" className="gap-2 h-11">
                  <Download className="w-4 h-4" />
                  {t('export')}
                </Button>
              </div>
              {/* Date range */}
              <div className="flex gap-3 mt-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{isRtl ? 'از:' : 'From:'}</span>
                  <Input
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    placeholder="1403/01/01"
                    className="w-36 text-sm"
                    dir="ltr"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{isRtl ? 'تا:' : 'To:'}</span>
                  <Input
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    placeholder="1403/12/29"
                    className="w-36 text-sm"
                    dir="ltr"
                  />
                </div>
                <span className="text-sm text-muted-foreground self-center">
                  {isRtl ? `${filtered.length} نتیجه` : `${filtered.length} result(s)`}
                </span>
              </div>
            </div>

            {/* Table / Cards */}
            <div className="glass rounded-2xl overflow-hidden">
              {/* Desktop table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50 bg-primary/5">
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">ID</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.customer')}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.provider')}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.service')}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.date')}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.time')}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.status')}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.payment')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r, idx) => (
                      <tr key={r.id} className={`border-b border-border/30 hover:bg-muted/30 transition-colors ${idx % 2 === 0 ? '' : 'bg-muted/10'}`}>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.id.slice(0,8).toUpperCase()}</td>
                        <td className="px-4 py-3">{r.profiles?.full_name ?? '—'}</td>
                        <td className="px-4 py-3">{r.providers?.profiles?.full_name ?? '—'}</td>
                        <td className="px-4 py-3">{getServiceLabel(r.service_type, locale)}</td>
                        <td className="px-4 py-3 font-mono text-xs">{r.jalali_date}</td>
                        <td className="px-4 py-3">{r.start_time}–{r.end_time}</td>
                        <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                        <td className="px-4 py-3">
                          {r.payments ? <StatusBadge status={r.payments.status as any} /> : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="py-16 text-center text-muted-foreground">
                    {isRtl ? 'نتیجه‌ای یافت نشد' : 'No results found'}
                  </div>
                )}
              </div>

              {/* Mobile cards */}
              <div className="lg:hidden divide-y divide-border/30">
                {filtered.map((r) => (
                  <div key={r.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-muted-foreground">{r.id.slice(0,8).toUpperCase()}</span>
                      <StatusBadge status={r.status} />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('columns.customer')}</span>
                      <span>{r.profiles?.full_name ?? '—'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('columns.provider')}</span>
                      <span>{r.providers?.profiles?.full_name ?? '—'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('columns.date')}</span>
                      <span>{r.jalali_date} {r.start_time}</span>
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="py-12 text-center text-muted-foreground">
                    {isRtl ? 'نتیجه‌ای یافت نشد' : 'No results found'}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ── USERS TAB ── */}
          <TabsContent value="users">
            <div className="glass rounded-2xl overflow-hidden">
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50 bg-primary/5">
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{isRtl ? 'نام' : 'Name'}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{isRtl ? 'نقش' : 'Role'}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{isRtl ? 'شهر' : 'City'}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{isRtl ? 'وضعیت' : 'Status'}</th>
                      <th className="text-start px-4 py-3 font-semibold text-muted-foreground">{t('columns.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, idx) => (
                      <tr key={u.id} className={`border-b border-border/30 hover:bg-muted/30 ${idx % 2 ? 'bg-muted/10' : ''}`}>
                        <td className="px-4 py-3">
                          <div>{u.full_name ?? '—'}</div>
                          <div className="text-xs text-muted-foreground">{u.id.slice(0,8)}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            u.role === 'admin' ? 'bg-primary/15 text-primary' :
                            u.role === 'provider' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">{u.city ? getCityLabel(u.city, locale) : '—'}</td>
                        <td className="px-4 py-3">
                          {u.is_active
                            ? <span className="badge-confirmed">{isRtl ? 'فعال' : 'Active'}</span>
                            : <span className="badge-cancelled">{isRtl ? 'تعلیق' : 'Suspended'}</span>}
                        </td>
                        <td className="px-4 py-3">
                          {u.role !== 'admin' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSuspend(u.id, u.is_active)}
                              className={`gap-1.5 ${u.is_active ? 'border-amber-500/40 text-amber-700' : 'border-emerald-500/40 text-emerald-700'}`}
                            >
                              {u.is_active ? <><Ban className="w-3.5 h-3.5" />{t('suspend')}</> : <><CheckCircle className="w-3.5 h-3.5" />{t('restore')}</>}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Mobile */}
              <div className="md:hidden divide-y divide-border/30">
                {users.map((u) => (
                  <div key={u.id} className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-medium">{u.full_name ?? u.id.slice(0,8)}</div>
                      <div className="text-xs text-muted-foreground">{u.role} · {u.city ?? '—'}</div>
                    </div>
                    {u.role !== 'admin' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSuspend(u.id, u.is_active)}
                      >
                        {u.is_active ? t('suspend') : t('restore')}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
