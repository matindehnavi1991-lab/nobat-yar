'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createClient } from '@/lib/supabase/client';
import { MapPin, Phone, Mail, Send, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const t      = useTranslations('contact');
  const locale = useLocale();
  const isRtl  = locale === 'fa';

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) {
      toast.error(isRtl ? 'همه فیلدها را پر کنید' : 'Please fill all fields');
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from('contact_messages').insert(form);
    if (error) {
      toast.error(t('error'));
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] py-16 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold mb-3">{t('title')}</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">{t('subtitle')}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact info */}
          <div className="flex flex-col gap-6">
            <div className="glass-card">
              <h2 className="text-xl font-bold mb-6">
                {isRtl ? 'اطلاعات تماس' : 'Contact Information'}
              </h2>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-0.5">
                      {isRtl ? 'آدرس' : 'Address'}
                    </div>
                    <div className="text-muted-foreground text-sm">{t('address')}</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 shrink-0">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-0.5">
                      {isRtl ? 'تلفن' : 'Phone'}
                    </div>
                    <div className="text-muted-foreground text-sm" dir="ltr">{t('phone')}</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 shrink-0">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-0.5">
                      {isRtl ? 'ایمیل' : 'Email'}
                    </div>
                    <div className="text-muted-foreground text-sm" dir="ltr">{t('email_label')}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* OpenStreetMap embed */}
            <div className="glass-card p-0 overflow-hidden rounded-2xl">
              <iframe
                title={t('mapTitle')}
                src="https://www.openstreetmap.org/export/embed.html?bbox=51.37%2C35.68%2C51.45%2C35.73&layer=mapnik"
                width="100%"
                height="220"
                style={{ border: 'none', display: 'block' }}
                loading="lazy"
              />
            </div>
          </div>

          {/* Form */}
          <div>
            {sent ? (
              <div className="glass-card text-center py-16 h-full flex flex-col items-center justify-center gap-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {isRtl ? 'پیام ارسال شد!' : 'Message sent!'}
                </h3>
                <p className="text-muted-foreground text-sm max-w-xs">{t('success')}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="glass-card space-y-4">
                <h2 className="text-xl font-bold mb-2">
                  {isRtl ? 'ارسال پیام' : 'Send a Message'}
                </h2>
                <div className="space-y-2">
                  <Label htmlFor="name">{t('name')}</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    placeholder={isRtl ? 'نام شما' : 'Your name'}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t('email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    placeholder="you@example.com"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">{t('subject')}</Label>
                  <Input
                    id="subject"
                    value={form.subject}
                    onChange={(e) => update('subject', e.target.value)}
                    placeholder={isRtl ? 'موضوع پیام' : 'Message subject'}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">{t('message')}</Label>
                  <Textarea
                    id="message"
                    value={form.message}
                    onChange={(e) => update('message', e.target.value)}
                    placeholder={isRtl ? 'متن پیام شما…' : 'Your message…'}
                    rows={5}
                  />
                </div>
                <Button type="submit" className="w-full gap-2" size="lg" loading={loading}>
                  <Send className="w-4 h-4" />
                  {t('send')}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
