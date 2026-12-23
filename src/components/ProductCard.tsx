import { formatSDGPrice } from '../lib/format';
import type { MenuItem } from '../types/catalog';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  item: MenuItem;
  categoryName?: string;
}

export function ProductCard({ item, categoryName }: ProductCardProps) {
  const formattedPrice = formatSDGPrice(item.price);

  return (
    <article className="relative flex w-full text-right rounded-2xl border border-[#E4E7E3] bg-white p-3 sm:p-0 sm:flex-col overflow-hidden">
      {/* Image */}
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-full sm:aspect-[4/3] sm:rounded-none">
        <ProductImage
          src={item.image_url}
          alt={item.name}
          compact={false}
          className="h-full w-full"
        />
      </div>

      {/* Content: Name and Price only */}
      <div className="flex flex-1 flex-col justify-between min-w-0 pr-3 sm:pr-0 sm:p-4">
        <div className="min-w-0">
          {categoryName && (
            <p className="text-[11px] font-medium text-[#586460] truncate mb-0.5">
              {categoryName}
            </p>
          )}
          <h3 className="font-display text-[15px] sm:text-base font-bold leading-snug text-[#141A18] line-clamp-2">
            {item.name}
          </h3>
        </div>

        {/* Price in SDG */}
        <div className="mt-2.5 sm:mt-3 flex items-baseline gap-1 pt-2 sm:border-t sm:border-[#F0F2EF]">
          <span className="font-display text-base sm:text-[17px] font-extrabold tabular-nums text-[#0E2722]">
            {formattedPrice}
          </span>
          <span className="text-xs font-bold text-[#A6720B]">
            ج.س
          </span>
        </div>
      </div>
    </article>
  );
}
