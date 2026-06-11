import { getTranslations } from 'next-intl/server';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { HelpCircle } from 'lucide-react';

interface FAQPageProps {
  params: { locale: string };
}

export default async function FAQPage({ params: { locale } }: FAQPageProps) {
  const t = await getTranslations({ locale, namespace: 'faq' });
  const isRtl = locale === 'fa';

  const faqs = [
    { q: t('q1'), a: t('a1') },
    { q: t('q2'), a: t('a2') },
    { q: t('q3'), a: t('a3') },
    { q: t('q4'), a: t('a4') },
    { q: t('q5'), a: t('a5') },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] py-16 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/15 border border-primary/30 mb-5">
            <HelpCircle className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold mb-3">{t('title')}</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">{t('subtitle')}</p>
        </div>

        {/* Accordion */}
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger>{faq.q}</AccordionTrigger>
              <AccordionContent>{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* CTA */}
        <div className="mt-12 glass-card text-center py-10">
          <h3 className="text-xl font-bold mb-2">
            {isRtl ? 'سوال دیگری دارید؟' : 'Still have questions?'}
          </h3>
          <p className="text-muted-foreground mb-5">
            {isRtl ? 'تیم پشتیبانی ما آماده کمک است.' : 'Our support team is ready to help.'}
          </p>
          <a
            href={`/${locale}/contact`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
          >
            {isRtl ? 'تماس با ما' : 'Contact Us'}
          </a>
        </div>
      </div>
    </div>
  );
}
