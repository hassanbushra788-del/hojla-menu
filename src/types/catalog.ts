export interface MenuItem {
  id: string | number;
  name: string;
  price: number | string;
  category: string | null;
  image_url: string | null;
}

export type CatalogStatus = 'loading' | 'ready' | 'error';
