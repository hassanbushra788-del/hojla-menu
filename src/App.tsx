import { useQuery } from '@tanstack/react-query';
import {
  CatalogSkeleton,
  ConnectionErrorState,
  EmptyCatalogState,
  type CatalogErrorInfo,
} from './components/CatalogStates';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { MENU_ITEMS_QUERY_KEY, useMenuRealtime } from './hooks/useMenuRealtime';
import { supabase } from './lib/supabase';
import type { MenuItem } from './types/catalog';

class CatalogQueryError extends Error {
  info: CatalogErrorInfo;

  constructor(info: CatalogErrorInfo) {
    super(info.message);
    this.name = 'CatalogQueryError';
    this.info = info;
  }
}

async function fetchMenuItems(): Promise<MenuItem[]> {
  const { data, error, status, statusText } = await supabase
    .schema('public')
    .from('menu_items')
    .select('id, name, description, price, category, image_url')
    .eq('is_available', true)
    .order('id', { ascending: true });

  if (error) {
    throw new CatalogQueryError({
      status: status || null,
      statusText: statusText || null,
      code: error.code || null,
      message: error.message || 'Unknown database error',
      hint: error.hint || null,
    });
  }

  return (data ?? []) as MenuItem[];
}

export default function App() {
  const {
    data: items = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<MenuItem[], CatalogQueryError | Error>({
    queryKey: MENU_ITEMS_QUERY_KEY,
    queryFn: fetchMenuItems,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    // Fallback automatic refetch every 3s while the menu is open (cleared automatically on unmount)
    refetchInterval: 3000,
    refetchIntervalInBackground: false,
  });

  useMenuRealtime();

  const errorInfo: CatalogErrorInfo | null = isError
    ? error instanceof CatalogQueryError
      ? error.info
      : {
          status: null,
          statusText: null,
          code: null,
          message: error?.message || 'Unknown database error',
          hint: null,
        }
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#0D0D0D] text-[#F5F5F0]">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {isLoading && <CatalogSkeleton />}

        {isError && errorInfo && (
          <ConnectionErrorState error={errorInfo} onRetry={() => void refetch()} />
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyCatalogState onRefresh={() => void refetch()} />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <section aria-label="الأصناف" className="animate-fade-in-up">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {items.map((item) => (
                <ProductCard key={String(item.id)} item={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
