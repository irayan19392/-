import { CameraOff } from 'lucide-react';
import { useState } from 'react';
import type { LanguageCode } from '../types/encyclopedia';
import { getUiStrings } from '../lib/i18n';

interface RealPhotoFrameProps {
  src?: string;
  alt: string;
  sourceLabel?: string;
  sourceUrl?: string;
  lang: LanguageCode;
  aspectClass?: string;
  className?: string;
  showCaption?: boolean;
  onClick?: () => void;
}

export function RealPhotoFrame({
  src,
  alt,
  sourceLabel,
  sourceUrl,
  lang,
  aspectClass = 'aspect-[16/10]',
  className = '',
  showCaption = false,
  onClick,
}: RealPhotoFrameProps) {
  const [failed, setFailed] = useState(false);
  const t = getUiStrings(lang);

  const hasValidSrc = Boolean(src && src.trim() && !failed);

  return (
    <figure className={`overflow-hidden ${className}`}>
      <div
        onClick={hasValidSrc ? onClick : undefined}
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#E9DFCD] dark:bg-[#12372E] ${
          hasValidSrc && onClick ? 'cursor-pointer group' : ''
        }`}
      >
        {hasValidSrc ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#19453A] via-[#276150] to-[#9F7A46] text-[#F5EFE4] border border-[#D6C9B0] dark:border-[#1E3B31]">
            <CameraOff className="w-6 h-6 text-[#E7C686] mb-2.5" strokeWidth={1.5} />
            <p className="text-sm font-medium text-[#FAF6EE]">
              {t.noVerifiedPhoto}
            </p>
            <p className="mt-1 text-xs text-[#E9DFCD]/85 max-w-xs leading-relaxed">
              {t.noVerifiedPhotoHint}
            </p>
          </div>
        )}
      </div>
      {showCaption && hasValidSrc && sourceLabel && (
        <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6358] dark:text-[#A3988C]">
          <span className="truncate">{alt}</span>
          {sourceUrl ? (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#D2C7B5] dark:decoration-[#4A423A] hover:text-[#1B4D3E] dark:hover:text-[#7FBFA7] whitespace-nowrap shrink-0"
            >
              {t.photoSourceLabel}: {sourceLabel}
            </a>
          ) : (
            <span className="whitespace-nowrap shrink-0">
              {t.photoSourceLabel}: {sourceLabel}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
