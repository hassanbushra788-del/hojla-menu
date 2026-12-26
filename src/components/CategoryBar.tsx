import { useEffect, useRef } from 'react';
import { getCategoryDisplayName } from '../lib/format';

export const ALL_CATEGORY_ID = '__all__';

interface CategoryBarProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  isLoading: boolean;
}

export function CategoryBar({
  categories,
  activeCategory,
  onSelectCategory,
  isLoading,
}: CategoryBarProps) {
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const activeButton = buttonRefs.current.get(activeCategory);
    if (activeButton) {
      activeButton.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeCategory]);

  const setButtonRef = (key: string) => (el: HTMLButtonElement | null) => {
    if (el) {
      buttonRefs.current.set(key, el);
    } else {
      buttonRefs.current.delete(key);
    }
  };

  return (
    <nav
      aria-label="أقسام المنيو"
      className="sticky top-0 z-30 h-[58px] border-b border-[rgba(212,175,55,0.18)] bg-[#0D0D0D]/92 backdrop-blur-md"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
        <div className="no-scrollbar flex h-full flex-1 items-center gap-2 overflow-x-auto scroll-smooth snap-x py-2">
          {isLoading ? (
            <>
              <div className="animate-skeleton h-9 w-16 shrink-0 rounded-xl bg-[#1F1F1D]" />
              <div className="animate-skeleton h-9 w-24 shrink-0 rounded-xl bg-[#1F1F1D]" />
              <div className="animate-skeleton h-9 w-24 shrink-0 rounded-xl bg-[#1F1F1D]" />
              <div className="animate-skeleton h-9 w-20 shrink-0 rounded-xl bg-[#1F1F1D]" />
            </>
          ) : (
            <>
              <button
                ref={setButtonRef(ALL_CATEGORY_ID)}
                type="button"
                onClick={() => onSelectCategory(ALL_CATEGORY_ID)}
                aria-pressed={activeCategory === ALL_CATEGORY_ID}
                className={`font-display snap-start shrink-0 whitespace-nowrap min-h-[38px] rounded-xl px-4 text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A] ${
                  activeCategory === ALL_CATEGORY_ID
                    ? 'bg-[#D4AF37] text-[#0D0D0D] shadow-[0_6px_18px_-8px_rgba(212,175,55,0.65)] hover:bg-[#E8C96A]'
                    : 'border border-[rgba(212,175,55,0.18)] bg-[#171717] text-[#F5F5F0]/85 hover:border-[#D4AF37]/45 hover:text-[#E8C96A]'
                }`}
              >
                الكل
              </button>
              {categories.map((categoryKey) => {
                const isActive = activeCategory === categoryKey;
                const displayLabel = getCategoryDisplayName(categoryKey);
                return (
                  <button
                    key={categoryKey}
                    ref={setButtonRef(categoryKey)}
                    type="button"
                    onClick={() => onSelectCategory(categoryKey)}
                    aria-pressed={isActive}
                    className={`font-display snap-start shrink-0 whitespace-nowrap min-h-[38px] rounded-xl px-4 text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A] ${
                      isActive
                        ? 'bg-[#D4AF37] text-[#0D0D0D] shadow-[0_6px_18px_-8px_rgba(212,175,55,0.65)] hover:bg-[#E8C96A]'
                        : 'border border-[rgba(212,175,55,0.18)] bg-[#171717] text-[#F5F5F0]/85 hover:border-[#D4AF37]/45 hover:text-[#E8C96A]'
                    }`}
                  >
                    {displayLabel}
                  </button>
                );
              })}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
