import { useEffect, useRef } from 'react';
import { Search } from 'lucide-react';

export const ALL_CATEGORY_ID = '__all__';

interface CategoryBarProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  isLoading: boolean;
  onFocusSearch: () => void;
}

export function CategoryBar({
  categories,
  selectedCategory,
  onSelectCategory,
  isLoading,
  onFocusSearch,
}: CategoryBarProps) {
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const activeButton = buttonRefs.current.get(selectedCategory);
    if (activeButton) {
      activeButton.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [selectedCategory]);

  const setButtonRef = (key: string) => (el: HTMLButtonElement | null) => {
    if (el) {
      buttonRefs.current.set(key, el);
    } else {
      buttonRefs.current.delete(key);
    }
  };

  return (
    <nav
      aria-label="أقسام المنتجات"
      className="sticky top-0 z-30 h-[56px] border-b border-[#E4E7E3] bg-white/92 backdrop-blur-md"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <div className="no-scrollbar flex h-full flex-1 items-center gap-2 overflow-x-auto scroll-smooth snap-x py-1.5">
          {isLoading ? (
            <>
              <div className="h-9 w-16 shrink-0 animate-pulse rounded-lg bg-[#EAECE8]" />
              <div className="h-9 w-24 shrink-0 animate-pulse rounded-lg bg-[#EAECE8]" />
              <div className="h-9 w-20 shrink-0 animate-pulse rounded-lg bg-[#EAECE8]" />
              <div className="h-9 w-28 shrink-0 animate-pulse rounded-lg bg-[#EAECE8]" />
            </>
          ) : (
            <>
              <button
                ref={setButtonRef(ALL_CATEGORY_ID)}
                type="button"
                onClick={() => onSelectCategory(ALL_CATEGORY_ID)}
                aria-pressed={selectedCategory === ALL_CATEGORY_ID}
                className={`font-display snap-start shrink-0 whitespace-nowrap min-h-[38px] rounded-lg px-4 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A0E] ${
                  selectedCategory === ALL_CATEGORY_ID
                    ? 'bg-[#0E2722] text-white shadow-sm'
                    : 'bg-[#F3F5F2] text-[#35403C] hover:bg-[#E8ECE7] hover:text-[#0E2722]'
                }`}
              >
                الكل
              </button>
              {categories.map((categoryName) => {
                const isActive = selectedCategory === categoryName;
                return (
                  <button
                    key={categoryName}
                    ref={setButtonRef(categoryName)}
                    type="button"
                    onClick={() => onSelectCategory(categoryName)}
                    aria-pressed={isActive}
                    className={`font-display snap-start shrink-0 whitespace-nowrap min-h-[38px] rounded-lg px-4 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A0E] ${
                      isActive
                        ? 'bg-[#0E2722] text-white shadow-sm'
                        : 'bg-[#F3F5F2] text-[#35403C] hover:bg-[#E8ECE7] hover:text-[#0E2722]'
                    }`}
                  >
                    {categoryName}
                  </button>
                );
              })}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onFocusSearch}
          aria-label="الانتقال إلى البحث"
          title="بحث"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E4E7E3] bg-[#F7F8F6] text-[#0E2722] transition-colors duration-150 hover:border-[#C88A0E]/50 hover:bg-[#FDF4DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A0E]"
        >
          <Search className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
      </div>
    </nav>
  );
}
