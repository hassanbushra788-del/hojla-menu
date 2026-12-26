import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CategoryBar, ALL_CATEGORY_ID } from './components/CategoryBar';
import {
  CatalogSkeleton,
  ConnectionErrorState,
  EmptyCatalogState,
  type CatalogErrorInfo,
} from './components/CatalogStates';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { getCategoryDisplayName } from './lib/format';
import { supabase } from './lib/supabase';
import type { CatalogStatus, ItemBadge, MenuItem } from './types/catalog';

function formatItemCount(count: number): string {
  if (count === 0) return 'لا توجد أصناف';
  if (count === 1) return 'صنف واحد';
  if (count === 2) return 'صنفان';
  if (count >= 3 && count <= 10) return `${count} أصناف`;
  return `${count} صنفاً`;
}

export default function App() {
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const [errorInfo, setErrorInfo] = useState<CatalogErrorInfo | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORY_ID);

  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());
  const isManualScrollRef = useRef(false);
  const manualScrollTimerRef = useRef<number | null>(null);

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

  // Derive unique categories dynamically from menu_items
  const categories = useMemo(() => {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const item of items) {
      const key = (item.category ?? '').trim();
      if (key && !seen.has(key)) {
        seen.add(key);
        unique.push(key);
      }
    }
    return unique;
  }, [items]);

  // Group items by category for seamless sticky scroll-spy browsing
  const groupedSections = useMemo(() => {
    const byCategory = new Map<string, MenuItem[]>();
    const uncategorized: MenuItem[] = [];

    for (const item of items) {
      const catKey = (item.category ?? '').trim();
      if (catKey) {
        const list = byCategory.get(catKey) ?? [];
        list.push(item);
        byCategory.set(catKey, list);
      } else {
        uncategorized.push(item);
      }
    }

    const sections: Array<{ key: string; title: string; items: MenuItem[] }> = [];
    for (const catKey of categories) {
      const list = byCategory.get(catKey);
      if (list && list.length > 0) {
        sections.push({
          key: catKey,
          title: getCategoryDisplayName(catKey),
          items: list,
        });
      }
    }
    if (uncategorized.length > 0) {
      sections.push({ key: '__other__', title: 'أصناف أخرى', items: uncategorized });
    }
    return sections;
  }, [categories, items]);

  // Keep only the subtle "الأكثر مبيعاً" gold badge on the first featured item
  const badgeMap = useMemo(() => {
    const map = new Map<string, ItemBadge>();
    const firstItem = groupedSections[0]?.items[0];
    if (firstItem) {
      map.set(String(firstItem.id), 'الأكثر مبيعاً');
    }
    return map;
  }, [groupedSections]);

  // Scroll-spy: highlight the active category in gold as the user scrolls
  useEffect(() => {
    if (status !== 'ready' || groupedSections.length === 0) {
      return;
    }

    const handleScroll = () => {
      if (isManualScrollRef.current) return;

      const scrollOffset = window.scrollY + 120;
      if (window.scrollY < 140) {
        setActiveCategory(ALL_CATEGORY_ID);
        return;
      }

      let currentKey = ALL_CATEGORY_ID;
      for (const section of groupedSections) {
        if (section.key === '__other__') continue;
        const el = sectionRefs.current.get(section.key);
        if (el && el.offsetTop <= scrollOffset) {
          currentKey = section.key;
        }
      }
      setActiveCategory(currentKey);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [status, groupedSections]);

  useEffect(() => {
    return () => {
      if (manualScrollTimerRef.current !== null) {
        window.clearTimeout(manualScrollTimerRef.current);
      }
    };
  }, []);

  const setSectionRef = (key: string) => (el: HTMLElement | null) => {
    if (el) {
      sectionRefs.current.set(key, el);
    } else {
      sectionRefs.current.delete(key);
    }
  };

  const handleSelectCategory = (category: string) => {
    setActiveCategory(category);
    isManualScrollRef.current = true;
    if (manualScrollTimerRef.current !== null) {
      window.clearTimeout(manualScrollTimerRef.current);
    }

    if (category === ALL_CATEGORY_ID) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const target = sectionRefs.current.get(category);
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }

    manualScrollTimerRef.current = window.setTimeout(() => {
      isManualScrollRef.current = false;
    }, 650);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0D0D0D] text-[#F5F5F0]">
      <Header />

      {status !== 'error' && (
        <CategoryBar
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          isLoading={status === 'loading'}
        />
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {status === 'loading' && <CatalogSkeleton />}

        {status === 'error' && errorInfo && (
          <ConnectionErrorState error={errorInfo} onRetry={loadCatalog} />
        )}

        {status === 'ready' && items.length === 0 && (
          <EmptyCatalogState onRefresh={loadCatalog} />
        )}

        {status === 'ready' && items.length > 0 && (
          <div className="space-y-10 sm:space-y-14">
            {groupedSections.map((section, idx) => (
              <section
                key={section.key}
                ref={setSectionRef(section.key)}
                id={`section-${section.key}`}
                style={{ animationDelay: `${Math.min(idx * 55, 220)}ms` }}
                className="animate-fade-in-up scroll-mt-20"
                aria-labelledby={`cat-heading-${section.key}`}
              >
                <div className="mb-4 sm:mb-5 flex items-baseline justify-between gap-4 border-b border-[rgba(212,175,55,0.18)] pb-3">
                  <h2
                    id={`cat-heading-${section.key}`}
                    className="font-display text-lg sm:text-xl font-extrabold text-[#F5F5F0] truncate"
                  >
                    {section.title}
                  </h2>
                  <span className="shrink-0 text-xs font-medium text-[#A3A3A3] tabular-nums">
                    {formatItemCount(section.items.length)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                  {section.items.map((item) => (
                    <ProductCard
                      key={String(item.id)}
                      item={item}
                      badge={badgeMap.get(String(item.id)) ?? null}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
