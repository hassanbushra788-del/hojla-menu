export interface MenuItem {
  id: string | number;
  name: string;
  description?: string | null;
  price: number | string;
  category: string | null;
  image_url: string | null;
}

export type ItemBadge = 'الأكثر مبيعاً' | null;

export type CatalogStatus = 'loading' | 'ready' | 'error';
