const ARABIC_DIACRITICS_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

/**
 * Normalizes Arabic text for fast, forgiving search on mobile keyboards.
 */
export function normalizeArabicText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

/**
 * Formats a price cleanly in Sudanese Pounds (ج.س) using Western digits for consistent tabular alignment.
 */
export function formatSDGPrice(price: number | string | null | undefined): string {
  const numeric = typeof price === 'number' ? price : Number(String(price ?? '').replace(/,/g, ''));
  if (!Number.isFinite(numeric)) {
    return '—';
  }
  const hasFraction = Math.abs(numeric % 1) > 0.001;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(numeric);
}

export function isValidImageUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}
