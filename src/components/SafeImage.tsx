import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { safeImageUrl } from '../lib/supabase';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackIcon?: 'image' | 'portrait';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackIcon = 'image',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validUrl = safeImageUrl(src);

  if (!validUrl || failed) {
    const initials = (fallbackLabel || alt || 'CSE')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] via-[#122D54] to-[#1D4073] text-white/90 ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackIcon === 'portrait' ? (
          <span className="font-serif text-3xl font-semibold tracking-wide text-[#D1AA56]">
            {initials || 'CS'}
          </span>
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <ImageOff className="h-6 w-6 text-[#D1AA56]/80" aria-hidden="true" />
            {fallbackLabel && (
              <span className="text-xs font-medium tracking-wide text-white/80">
                {fallbackLabel}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={validUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
