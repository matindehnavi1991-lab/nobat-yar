import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import ProviderCard from '@/components/provider/ProviderCard';
import SearchBar from '@/components/home/SearchBar';
import type { Provider, ServiceType } from '@/types';
import { getServiceLabel, getCityLabel } from '@/lib/utils';

interface ProvidersPageProps {
  params: { locale: string };
  searchParams: { city?: string; service?: string };
}

export default async function ProvidersPage({ params: { locale }, searchParams }: ProvidersPageProps) {
  const t = await getTranslations({ locale });
  const supabase = await createClient();

  let query = supabase
    .from('providers')
    .select('*, profiles(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (searchParams.service) {
    query = query.eq('service_type', searchParams.service);
  }

  const { data: allProviders } = await query;

  // City filter is on the profiles join — filter client-side
  let providers = (allProviders ?? []) as Provider[];
  if (searchParams.city) {
    providers = providers.filter((p) => p.profiles?.city === searchParams.city);
  }

  const hasFilters = searchParams.city || searchParams.service;
  const filterDesc = [
    searchParams.service && getServiceLabel(searchParams.service as ServiceType, locale),
    searchParams.city && getCityLabel(searchParams.city, locale),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="min-h-[calc(100vh-64px)] py-12 bg-gradient-noble-light dark:bg-gradient-noble-dark">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold mb-3">
            {t('providers.title')}
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t('providers.subtitle')}
          </p>
        </div>

        {/* Search bar */}
        <div className="max-w-3xl mx-auto mb-10">
          <SearchBar />
        </div>

        {/* Active filter description */}
        {hasFilters && (
          <div className="flex items-center gap-3 mb-6 max-w-5xl mx-auto">
            <span className="glass px-4 py-1.5 rounded-full text-sm text-primary border border-primary/30">
              {filterDesc}
            </span>
            <a
              href={`/${locale}/providers`}
              className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
            >
              {locale === 'fa' ? 'پاک کردن فیلتر' : 'Clear filters'}
            </a>
            <span className="ms-auto text-sm text-muted-foreground">
              {t('search.showingResults', { count: providers.length })}
            </span>
          </div>
        )}

        {/* Grid */}
        {providers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {providers.map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        ) : (
          <div className="glass rounded-2xl p-16 text-center max-w-lg mx-auto">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-muted-foreground">{t('search.noResults')}</p>
            <a href={`/${locale}/providers`} className="mt-4 inline-block text-sm text-primary hover:underline">
              {locale === 'fa' ? 'مشاهده همه خدمات‌دهندگان' : 'View all providers'}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
