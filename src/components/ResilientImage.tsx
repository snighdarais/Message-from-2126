import { useState } from 'react';
import { Globe2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_30%_25%,rgba(185,28,44,0.22),rgba(217,138,67,0.12)_48%,#08080a_100%)] ${className}`}
      >
        <Globe2 className="w-9 h-9 text-[#D98A43] mb-3" />
        <p className="font-display text-lg font-semibold text-[#F4F4F5]">{fallbackTitle}</p>
        <p className="text-xs text-[#A4A8B3] mt-1 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
