import { PackageOpen, RefreshCw, WifiOff } from 'lucide-react';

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
    <div aria-busy="true" aria-label="جاري تحميل الأصناف...">
      <div className="mb-4 flex items-center justify-between">
        <div className="animate-skeleton h-6 w-36 rounded-md bg-[#1F1F1C]" />
        <div className="animate-skeleton h-4 w-16 rounded-md bg-[#1A1A18]" />
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {placeholders.map((_, index) => (
          <div
            key={index}
            className="flex rounded-2xl border border-[rgba(212,175,55,0.14)] bg-[#171717] p-3 sm:flex-col sm:p-0 overflow-hidden"
          >
            <div className="animate-skeleton h-28 w-28 shrink-0 rounded-xl bg-[#22211C] sm:h-auto sm:w-full sm:aspect-[4/3] sm:rounded-none" />
            <div className="flex flex-1 flex-col justify-between pr-3 sm:p-4 sm:pr-4">
              <div className="space-y-2">
                <div className="animate-skeleton h-4 w-3/4 rounded bg-[#26251F]" />
                <div className="animate-skeleton h-3 w-1/2 rounded bg-[#1F1E1A]" />
              </div>
              <div className="mt-4 pt-2.5 border-t border-[rgba(212,175,55,0.1)]">
                <div className="animate-skeleton h-5 w-24 rounded bg-[#2B281E]" />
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
    <div className="mx-auto my-8 max-w-lg rounded-2xl border border-[rgba(248,113,113,0.28)] bg-[#171717] p-6 sm:p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F87171]/25 bg-[#F87171]/10 text-[#F87171]">
        <WifiOff className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
      </div>
      <h2 className="font-display mt-4 text-lg sm:text-xl font-bold text-[#F5F5F0]">
        تعذر تحميل قائمة الأصناف
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">
        حدث خطأ أثناء الاتصال بقاعدة البيانات. يرجى مراجعة التفاصيل أدناه أو المحاولة مرة أخرى.
      </p>

      <div
        className="mt-4 rounded-xl border border-[rgba(248,113,113,0.22)] bg-[#0D0D0D] p-3.5 text-left font-mono text-xs text-[#FCA5A5] space-y-1.5 break-words"
        dir="ltr"
      >
        {hasHttpStatus && (
          <div>
            <span className="font-bold text-[#F87171]">HTTP:</span> {error.status}
            {error.statusText ? ` ${error.statusText}` : ''}
          </div>
        )}
        {error.code && (
          <div>
            <span className="font-bold text-[#F87171]">Code:</span> {error.code}
          </div>
        )}
        <div>
          <span className="font-bold text-[#F87171]">Message:</span> {error.message || 'Unknown error'}
        </div>
        {error.hint && (
          <div className="pt-1 text-[#FCA5A5]/85">
            <span className="font-bold text-[#F87171]">Hint:</span> {error.hint}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="font-display mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 text-sm font-extrabold text-[#0D0D0D] transition-colors hover:bg-[#E8C96A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A]"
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
    <div className="mx-auto my-10 max-w-md rounded-2xl border border-[rgba(212,175,55,0.18)] bg-[#171717] px-6 py-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37]">
        <PackageOpen className="h-7 w-7" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <h2 className="font-display mt-4 text-lg font-bold text-[#F5F5F0]">
        لا توجد أصناف متاحة حالياً
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[#A3A3A3]">
        القائمة فارغة في الوقت الحالي. سيتم عرض الأصناف هنا فور إضافتها وتفعيلها.
      </p>
      <button
        type="button"
        onClick={onRefresh}
        className="font-display mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#0D0D0D] px-5 text-sm font-bold text-[#E8C96A] transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A]"
      >
        <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        <span>تحديث القائمة</span>
      </button>
    </div>
  );
}
