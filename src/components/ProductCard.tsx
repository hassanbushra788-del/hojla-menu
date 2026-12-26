import { Award } from 'lucide-react';
import { formatSDGPrice } from '../lib/format';
import type { ItemBadge, MenuItem } from '../types/catalog';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  item: MenuItem;
  badge?: ItemBadge;
}

export function ProductCard({ item, badge = null }: ProductCardProps) {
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
        {badge && (
          <div className="hidden sm:inline-flex items-center gap-1 absolute top-3 right-3 rounded-lg bg-[#D4AF37] px-2.5 py-1 text-[11px] font-extrabold text-[#0D0D0D] shadow-md">
            <Award className="h-3 w-3 shrink-0" strokeWidth={2.3} aria-hidden="true" />
            <span>{badge}</span>
          </div>
        )}
      </div>

      {/* Content: Name, optional description, and Price only */}
      <div className="flex flex-1 flex-col justify-between min-w-0 pr-3 sm:pr-0 sm:p-4">
        <div className="min-w-0">
          {badge && (
            <div className="mb-1 inline-flex sm:hidden items-center gap-1 rounded-md bg-[#D4AF37]/15 border border-[#D4AF37]/35 px-2 py-0.5 text-[10px] font-bold text-[#E8C96A]">
              <Award className="h-2.5 w-2.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
              <span>{badge}</span>
            </div>
          )}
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
