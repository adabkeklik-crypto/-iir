import React, { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  variant?: 'avatar' | 'cover';
}

const getInitials = (label?: string): string => {
  if (!label) return 'M';
  const parts = label.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
};

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  variant = 'cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    if (variant === 'avatar') {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex items-center justify-center bg-accent-soft text-accent font-headline font-semibold select-none ${className}`}
        >
          <span className="text-[0.82em] tracking-wide">{getInitials(fallbackLabel || alt)}</span>
        </div>
      );
    }
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-surface-muted text-ink-muted p-6 text-center ${className}`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-45"
        >
          <path
            d="M8 24L24 8M12 10C15 7 21 7 24 10C21 15 17 19 10 22"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="10" cy="22" r="2.5" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        {fallbackLabel && (
          <span className="font-headline italic text-sm text-ink-soft max-w-[18ch] truncate">
            {fallbackLabel}
          </span>
        )}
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
};
