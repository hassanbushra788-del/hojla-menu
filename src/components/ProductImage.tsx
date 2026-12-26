import { useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { isValidImageUrl } from '../lib/format';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
  compact?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  compact = false,
}: ProductImageProps) {
  const validSrc = isValidImageUrl(src) ? src.trim() : null;
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    setLoaded(false);
  }, [validSrc]);

  const showFallback = !validSrc || hasError;

  return (
    <div className={`relative overflow-hidden bg-[#121210] ${className}`}>
      {showFallback ? (
        <div
          className="relative flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_35%,rgba(212,175,55,0.12),rgba(23,23,23,0.96)_68%,#0D0D0D_100%)]"
          role="img"
          aria-label={alt}
        >
          {/* Subtle luxury corner hairline frame */}
          <div
            className={`pointer-events-none absolute rounded-lg border border-[#D4AF37]/15 ${
              compact ? 'inset-2' : 'inset-3 sm:inset-3.5'
            }`}
            aria-hidden="true"
          />
          <div
            className={`relative flex items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[#0D0D0D]/80 ${
              compact ? 'h-11 w-11' : 'h-11 w-11 sm:h-14 sm:w-14'
            }`}
          >
            <UtensilsCrossed
              className={compact ? 'h-5 w-5 text-[#D4AF37]' : 'h-5 w-5 sm:h-6 sm:w-6 text-[#D4AF37]'}
              strokeWidth={1.5}
            />
          </div>
          {!compact && (
            <span className="font-display relative mt-2.5 hidden sm:inline text-[11px] font-semibold tracking-wide text-[#D4AF37]/75">
              هجلة عرفة التجاري
            </span>
          )}
        </div>
      ) : (
        <>
          {!loaded && (
            <div
              className="animate-skeleton absolute inset-0 bg-[#201E19]"
              aria-hidden="true"
            />
          )}
          <img
            src={validSrc}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setHasError(true)}
            className={`h-full w-full object-cover transition-all duration-300 ease-out ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${imgClassName}`}
          />
        </>
      )}
    </div>
  );
}
