import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { isValidImageUrl } from '../lib/format';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
  compact?: boolean;
  unavailable?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  compact = false,
  unavailable = false,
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
    <div
      className={`relative overflow-hidden bg-[#F1F3F0] ${className}`}
    >
      {showFallback ? (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F4F5F2] via-[#EFF2EE] to-[#E6EAE4] text-[#0E2722]/40 ${
            unavailable ? 'grayscale' : ''
          }`}
          role="img"
          aria-label={alt}
        >
          <div className="pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true">
            <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="hat-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#0E2722" strokeWidth="0.7" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#hat-grid)" />
            </svg>
          </div>
          <div
            className={`relative flex items-center justify-center rounded-xl border border-[#C88A0E]/20 bg-white/80 shadow-xs ${
              compact ? 'h-11 w-11' : 'h-11 w-11 sm:h-14 sm:w-14'
            }`}
          >
            <Package
              className={compact ? 'h-5 w-5 text-[#C88A0E]' : 'h-5 w-5 sm:h-6 sm:w-6 text-[#C88A0E]'}
              strokeWidth={1.6}
            />
          </div>
          {!compact && (
            <span className="font-display relative mt-2.5 hidden sm:inline text-[11px] font-semibold tracking-wide text-[#586460]">
              هجلة عرفة التجاري
            </span>
          )}
        </div>
      ) : (
        <>
          {!loaded && (
            <div
              className="absolute inset-0 animate-pulse bg-[#EAECE8]"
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
            className={`h-full w-full object-cover transition-opacity duration-200 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${unavailable ? 'grayscale-[0.65]' : ''} ${imgClassName}`}
          />
        </>
      )}
    </div>
  );
}
