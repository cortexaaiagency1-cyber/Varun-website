import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  darkFallback?: boolean;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  darkFallback = false,
  priority = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 p-8 text-center ${
          darkFallback
            ? 'bg-gradient-to-br from-[#18181b] via-[#121215] to-[#0f172a] text-[#a1a1aa]'
            : 'bg-gradient-to-br from-[#eaeae5] via-[#f0f0ec] to-[#dfe4f2] text-[#575753]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-display text-sm font-medium tracking-tight opacity-85">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
