import type { MenuItem } from '../types/catalog';

/**
 * Minimal starter catalog mirroring the `menu_items` schema directly.
 * Displayed automatically until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured.
 */
export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    name: 'بيتزا صغيرة',
    price: 12000,
    category: 'البيتزا',
    image_url: '/src/assets/images/product_small_pizza_1797685707097.jpg',
  },
];
