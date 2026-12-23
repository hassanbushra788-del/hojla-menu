import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CategoryBar, ALL_CATEGORY_ID } from './components/CategoryBar';
import {
  CatalogSkeleton,
  ConnectionErrorState,
  EmptyCatalogState,
  EmptyResultsState,
  type CatalogErrorInfo,
} from './components/CatalogStates';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { normalizeArabicText } from './lib/format';
import { supabase } from './lib/supabase';
import type { CatalogStatus, MenuItem } from './types/catalog';

function formatItemCount(count: number): string {
  if (count === 0) return 'لا توجد منتجات';
  if (count === 1) return 'منتج واحد';
  if (count === 2) return 'منتجان';
  if (count >= 3 && count <= 10) return `${count} منتجات`;
  return `${count} منتجاً`;
}

export default function App() {
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const [errorInfo, setErrorInfo] = useState<CatalogErrorInfo | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORY_ID);
  const [searchQuery, setSearchQuery] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const contentTopRef = useRef<HTMLElement | null>(null);

  const loadCatalog = useCallback(async () => {
    setStatus('loading');
    setErrorInfo(null);

    try {
      const { data, error, status: httpStatus, statusText } = await supabase
        .schema('public')
        .from('menu_items')
        .select('id, name, price, category, image_url')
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

  // Derive unique categories dynamically from the fetched menu_items
  const categories = useMemo(() => {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const item of items) {
      const name = (item.category ?? '').trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        unique.push(name);
      }
    }
    return unique;
  }, [items]);

  // Reset active category if it no longer exists after a reload
  useEffect(() => {
    if (
      selectedCategory !== ALL_CATEGORY_ID &&
      !categories.includes(selectedCategory)
    ) {
      setSelectedCategory(ALL_CATEGORY_ID);
    }
  }, [categories, selectedCategory]);

  const normalizedQuery = useMemo(() => normalizeArabicText(searchQuery), [searchQuery]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const itemCategory = (item.category ?? '').trim();

      if (selectedCategory !== ALL_CATEGORY_ID && itemCategory !== selectedCategory) {
        return false;
      }

      if (!normalizedQuery) return true;

      const haystack = normalizeArabicText(`${item.name} ${itemCategory}`);
      return haystack.includes(normalizedQuery);
    });
  }, [items, selectedCategory, normalizedQuery]);

  // Group items by unique category when browsing "الكل" without an active search query
  const groupedSections = useMemo(() => {
    if (selectedCategory !== ALL_CATEGORY_ID || normalizedQuery) {
      return null;
    }

    const byCategory = new Map<string, MenuItem[]>();
    const uncategorized: MenuItem[] = [];

    for (const item of filteredItems) {
      const catName = (item.category ?? '').trim();
      if (catName) {
        const list = byCategory.get(catName) ?? [];
        list.push(item);
        byCategory.set(catName, list);
      } else {
        uncategorized.push(item);
      }
    }

    const sections: Array<{ key: string; title: string; items: MenuItem[] }> = [];
    for (const catName of categories) {
      const list = byCategory.get(catName);
      if (list && list.length > 0) {
        sections.push({ key: catName, title: catName, items: list });
      }
    }
    if (uncategorized.length > 0) {
      sections.push({ key: '__other__', title: 'أصناف أخرى', items: uncategorized });
    }

    return sections;
  }, [categories, filteredItems, selectedCategory, normalizedQuery]);

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    if (window.scrollY > 180 && contentTopRef.current) {
      const offsetTop = contentTopRef.current.offsetTop - 64;
      window.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
    }
  };

  const handleFocusSearch = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    }, 180);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory(ALL_CATEGORY_ID);
  };

  const activeCategoryLabel =
    selectedCategory === ALL_CATEGORY_ID ? undefined : selectedCategory;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F6] text-[#141A18]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchInputRef={searchInputRef}
      />

      {status !== 'error' && (
        <CategoryBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          isLoading={status === 'loading'}
          onFocusSearch={handleFocusSearch}
        />
      )}

      <main
        ref={contentTopRef}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        {status === 'loading' && <CatalogSkeleton />}

        {status === 'error' && errorInfo && (
          <ConnectionErrorState error={errorInfo} onRetry={loadCatalog} />
        )}

        {status === 'ready' && items.length === 0 && (
          <EmptyCatalogState onRefresh={loadCatalog} />
        )}

        {status === 'ready' && items.length > 0 && filteredItems.length === 0 && (
          <EmptyResultsState
            hasSearch={Boolean(normalizedQuery)}
            onReset={handleResetFilters}
          />
        )}

        {status === 'ready' && filteredItems.length > 0 && groupedSections && (
          <div className="space-y-9 sm:space-y-12">
            {groupedSections.map((section) => (
              <section key={section.key} aria-labelledby={`cat-heading-${section.key}`}>
                <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#E4E7E3] pb-2.5">
                  <h2
                    id={`cat-heading-${section.key}`}
                    className="font-display text-lg sm:text-xl font-extrabold text-[#0E2722]"
                  >
                    {section.title}
                  </h2>
                  <span className="shrink-0 text-xs font-medium text-[#586460] tabular-nums">
                    {formatItemCount(section.items.length)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                  {section.items.map((item) => (
                    <ProductCard key={String(item.id)} item={item} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {status === 'ready' && filteredItems.length > 0 && !groupedSections && (
          <section aria-label={activeCategoryLabel ?? 'نتائج البحث'}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E4E7E3] pb-2.5">
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0E2722]">
                  {normalizedQuery
                    ? `نتائج البحث عن "${searchQuery.trim()}"`
                    : activeCategoryLabel ?? 'المنتجات'}
                </h2>
                {normalizedQuery && activeCategoryLabel && (
                  <span className="text-xs text-[#586460]">
                    في قسم {activeCategoryLabel}
                  </span>
                )}
              </div>
              <span className="shrink-0 text-xs font-medium text-[#586460] tabular-nums">
                {formatItemCount(filteredItems.length)}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {filteredItems.map((item) => (
                <ProductCard
                  key={String(item.id)}
                  item={item}
                  categoryName={
                    selectedCategory === ALL_CATEGORY_ID
                      ? (item.category ?? '').trim() || undefined
                      : undefined
                  }
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
