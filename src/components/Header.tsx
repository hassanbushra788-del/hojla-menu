import type { RefObject } from 'react';
import { Search, X } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
}

export function Header({ searchQuery, onSearchChange, searchInputRef }: HeaderProps) {
  return (
    <header className="relative bg-white border-b border-[#E4E7E3]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 pb-5 sm:pt-6 sm:pb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
          {/* Brand Identity */}
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl bg-[#FAFBF9] border border-[#E4E7E3] p-1.5 flex items-center justify-center overflow-hidden">
              <img
                src="/assets/aistudio/logo_2510b74a.png"
                alt="شعار مركز هجلة عرفة التجاري"
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0E2722] truncate">
                هجلة عرفة التجاري
              </h1>
              <p className="mt-0.5 text-[13px] sm:text-sm text-[#586460] truncate">
                الكتالوج الإلكتروني والأسعار بالجنيه السوداني
              </p>
            </div>
          </div>

          {/* Search Input */}
          <div className="w-full md:max-w-md lg:max-w-lg shrink-0">
            <label htmlFor="catalog-search" className="sr-only">
              ابحث عن منتج أو صنف
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute right-3.5 h-[18px] w-[18px] text-[#586460]"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ابحث عن منتج أو قسم..."
                autoComplete="off"
                className="w-full min-h-[46px] rounded-xl border border-[#DCE0DA] bg-[#F7F8F6] pr-10 pl-10 text-sm sm:text-[15px] text-[#141A18] placeholder:text-[#6E7A76] transition-colors duration-150 focus:border-[#0E2722] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C88A0E]/25 [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="مسح البحث"
                  className="absolute left-1.5 flex h-9 w-9 items-center justify-center rounded-lg text-[#586460] transition-colors hover:bg-[#E7EAE5] hover:text-[#0E2722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A0E]"
                >
                  <X className="h-4 w-4" strokeWidth={2.2} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delicate brand gold bottom hairline */}
      <div
        className="h-[2px] w-full bg-gradient-to-l from-[#0E2722] via-[#C88A0E] to-[#0E2722] opacity-85"
        aria-hidden="true"
      />
    </header>
  );
}
