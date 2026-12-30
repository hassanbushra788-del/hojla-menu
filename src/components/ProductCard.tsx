import { formatSDGPrice } from '../lib/format';
import type { MenuItem } from '../types/catalog';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  item: MenuItem;
}

export function ProductCard({ item }: ProductCardProps) {
  const formattedPrice = formatSDGPrice(item.price);

  return (
    <article className="group relative flex w-full text-right rounded-2xl border border-[rgba(212,175,55,0.18)] bg-[#171717] p-3 sm:p-0 sm:flex-col overflow-hidden transition-all duration-200 ease-out hover:border-[rgba(212,175,55,0.48)] hover:shadow-[0_12px_32px_-12px_rgba(212,175,55,0.2)]">
      {/* Image */}
      <div className="relative h-28 w-28 aspect-square shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-full sm:aspect-[4/3] sm:rounded-none">
        <ProductImage
          src={item.image_url}
          alt={item.name}
          compact={false}
          className="h-full w-full"
          imgClassName="group-hover:scale-[1.03]"
        />
      </div>

      {/* Content: Name, optional description, and Price only */}
      <div className="flex flex-1 flex-col justify-between min-w-0 pr-3 sm:pr-0 sm:p-4">
        <div className="min-w-0">
          <h3 className="font-display text-[15px] sm:text-base font-bold leading-snug text-[#F5F5F0] line-clamp-2 transition-colors group-hover:text-[#E8C96A]">
            {item.name}
          </h3>
          {item.description && (
            <p className="mt-1 text-[13px] leading-relaxed text-[#A3A3A3] line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        {/* Price in SDG */}
        <div className="mt-3 sm:mt-4 flex items-baseline gap-1 pt-2.5 border-t border-[rgba(212,175,55,0.12)]">
          <span className="font-display text-base sm:text-[17px] font-extrabold tabular-nums text-[#D4AF37]">
            {formattedPrice}
          </span>
          <span className="text-xs font-bold text-[#D4AF37]/80 shrink-0">
            ج.س
          </span>
        </div>
      </div>
    </article>
  );
}
