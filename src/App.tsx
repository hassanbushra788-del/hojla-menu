import { useCallback, useEffect, useState } from 'react';
import {
  CatalogSkeleton,
  ConnectionErrorState,
  EmptyCatalogState,
  type CatalogErrorInfo,
} from './components/CatalogStates';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { supabase } from './lib/supabase';
import type { CatalogStatus, MenuItem } from './types/catalog';

export default function App() {
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const [errorInfo, setErrorInfo] = useState<CatalogErrorInfo | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);

  const loadCatalog = useCallback(async () => {
    setStatus('loading');
    setErrorInfo(null);

    try {
      const { data, error, status: httpStatus, statusText } = await supabase
        .schema('public')
        .from('menu_items')
        .select('id, name, description, price, category, image_url')
        .eq('is_available', true)
        .order('id', { ascending: true });

      if (error) {
        setErrorInfo({
          status: httpStatus || null,
          statusText: statusText || null,
          code: error.code || null,
          message: error.message || 'Unknown database error',
          hint: error.hint || null,
        });
        setStatus('error');
        return;
      }

      setItems((data ?? []) as MenuItem[]);
      setStatus('ready');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Unknown database error';
      setErrorInfo({
        status: null,
        statusText: null,
        code: null,
        message: msg,
        hint: null,
      });
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0D0D0D] text-[#F5F5F0]">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {status === 'loading' && <CatalogSkeleton />}

        {status === 'error' && errorInfo && (
          <ConnectionErrorState error={errorInfo} onRetry={loadCatalog} />
        )}

        {status === 'ready' && items.length === 0 && (
          <EmptyCatalogState onRefresh={loadCatalog} />
        )}

        {status === 'ready' && items.length > 0 && (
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
