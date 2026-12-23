import { PackageOpen, RefreshCw, SearchX, WifiOff } from 'lucide-react';

export interface CatalogErrorInfo {
  status?: number | null;
  statusText?: string | null;
  code?: string | null;
  message: string;
  hint?: string | null;
}

export function CatalogSkeleton() {
  const placeholders = Array.from({ length: 8 });
  return (
    <div aria-busy="true" aria-label="جاري تحميل المنتجات...">
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-36 animate-pulse rounded-md bg-[#E6EAE4]" />
        <div className="h-4 w-16 animate-pulse rounded-md bg-[#EAECE8]" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {placeholders.map((_, index) => (
          <div
            key={index}
            className="flex rounded-2xl border border-[#E4E7E3] bg-white p-3 sm:flex-col sm:p-0 overflow-hidden"
          >
            <div className="h-28 w-28 shrink-0 animate-pulse rounded-xl bg-[#EAECE8] sm:h-auto sm:w-full sm:aspect-[4/3] sm:rounded-none" />
            <div className="flex flex-1 flex-col justify-between pr-3 sm:p-4 sm:pr-4">
              <div className="space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-[#E4E7E3]" />
              </div>
              <div className="mt-4 pt-2 sm:border-t sm:border-[#F0F2EF]">
                <div className="h-5 w-24 animate-pulse rounded bg-[#E4E7E3]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ConnectionErrorStateProps {
  error: CatalogErrorInfo;
  onRetry: () => void;
}

export function ConnectionErrorState({ error, onRetry }: ConnectionErrorStateProps) {
  const hasHttpStatus = typeof error.status === 'number' && error.status > 0;

  return (
    <div className="mx-auto my-8 max-w-lg rounded-2xl border border-[#E9DFDF] bg-white p-6 sm:p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF3F2] text-[#B42318]">
        <WifiOff className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
      </div>
      <h2 className="font-display mt-4 text-lg sm:text-xl font-bold text-[#141A18]">
        تعذر تحميل قائمة المنتجات
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#586460]">
        حدث خطأ أثناء الاتصال بقاعدة البيانات. يرجى مراجعة التفاصيل أدناه أو المحاولة مرة أخرى.
      </p>

      <div
        className="mt-4 rounded-xl border border-[#F2D5D3] bg-[#FEF8F8] p-3.5 text-left font-mono text-xs text-[#7A271A] space-y-1.5 break-words"
        dir="ltr"
      >
        {hasHttpStatus && (
          <div>
            <span className="font-bold">HTTP:</span> {error.status}
            {error.statusText ? ` ${error.statusText}` : ''}
          </div>
        )}
        {error.code && (
          <div>
            <span className="font-bold">Code:</span> {error.code}
          </div>
        )}
        <div>
          <span className="font-bold">Message:</span> {error.message || 'Unknown error'}
        </div>
        {error.hint && (
          <div className="pt-1 text-[#912018]/90">
            <span className="font-bold">Hint:</span> {error.hint}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="font-display mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0E2722] px-6 text-sm font-bold text-white transition-colors hover:bg-[#163B33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A0E]"
      >
        <RefreshCw className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
        <span>إعادة المحاولة</span>
      </button>
    </div>
  );
}

interface EmptyCatalogStateProps {
  onRefresh: () => void;
}

export function EmptyCatalogState({ onRefresh }: EmptyCatalogStateProps) {
  return (
    <div className="mx-auto my-10 max-w-md rounded-2xl border border-[#E4E7E3] bg-white px-6 py-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF4DC] text-[#A6720B]">
        <PackageOpen className="h-7 w-7" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <h2 className="font-display mt-4 text-lg font-bold text-[#0E2722]">
        لا توجد منتجات متاحة حالياً
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[#586460]">
        القائمة فارغة في الوقت الحالي. سيتم عرض الأصناف هنا فور إضافتها وتفعيلها.
      </p>
      <button
        type="button"
        onClick={onRefresh}
        className="font-display mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCE0DA] bg-[#FAFBF9] px-5 text-sm font-bold text-[#0E2722] transition-colors hover:border-[#C88A0E]/60 hover:bg-[#FDF4DC]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A0E]"
      >
        <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        <span>تحديث القائمة</span>
      </button>
    </div>
  );
}

interface EmptyResultsStateProps {
  hasSearch: boolean;
  onReset: () => void;
}

export function EmptyResultsState({ hasSearch, onReset }: EmptyResultsStateProps) {
  return (
    <div className="mx-auto my-10 max-w-md rounded-2xl border border-[#E4E7E3] bg-white px-6 py-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F5F2] text-[#586460]">
        <SearchX className="h-7 w-7" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <h2 className="font-display mt-4 text-lg font-bold text-[#141A18]">
        {hasSearch ? 'لا توجد منتجات مطابقة لبحثك' : 'لا توجد منتجات في هذا القسم حالياً'}
      </h2>
      <p className="mt-1.5 text-sm text-[#586460]">
        {hasSearch
          ? 'جرّب البحث بكلمة أخرى أو تصفح جميع الأقسام المتاحة.'
          : 'يمكنك تصفح بقية الأقسام من الشريط العلوي.'}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="font-display mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0E2722] px-6 text-sm font-bold text-white transition-colors hover:bg-[#163B33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A0E]"
      >
        {hasSearch ? 'مسح البحث وعرض الكل' : 'عرض جميع المنتجات'}
      </button>
    </div>
  );
}
