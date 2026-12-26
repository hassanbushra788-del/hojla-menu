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

const CATEGORY_LABELS: Record<string, string> = {
  mains: 'الأطباق الرئيسية',
  main: 'الأطباق الرئيسية',
  grills: 'المشويات',
  grill: 'المشويات',
  drinks: 'المشروبات',
  drink: 'المشروبات',
  beverages: 'المشروبات',
  juices: 'العصائر',
  juice: 'العصائر',
  pizza: 'البيتزا',
  pizzas: 'البيتزا',
  sandwiches: 'الساندويتشات',
  sandwich: 'الساندويتشات',
  burgers: 'البرجر',
  burger: 'البرجر',
  appetizers: 'المقبلات',
  starters: 'المقبلات',
  salads: 'السلطات',
  salad: 'السلطات',
  desserts: 'الحلويات',
  dessert: 'الحلويات',
  sides: 'الإضافات',
  breakfast: 'الفطور',
  coffee: 'القهوة',
  tea: 'الشاي',
  hot: 'مشروبات ساخنة',
  cold: 'مشروبات باردة',
};

export function getCategoryDisplayName(rawCategory: string): string {
  const trimmed = rawCategory.trim();
  if (!trimmed) return 'أصناف أخرى';
  const mapped = CATEGORY_LABELS[trimmed.toLowerCase()];
  return mapped ?? trimmed;
}
