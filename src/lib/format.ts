/**
 * Formats a price cleanly in Sudanese Pounds (ج.س) using tabular Western digits.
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
