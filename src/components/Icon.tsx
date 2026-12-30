import React from 'react';

interface IconProps {
  name: string;
  className?: string;
  filled?: boolean;
  size?: number;
}

export const Icon: React.FC<IconProps> = ({ name, className = '', filled = false, size }) => (
  <span
    aria-hidden="true"
    className={`material-symbols-outlined shrink-0 select-none ${className}`}
    style={{
      fontSize: size ? `${size}px` : undefined,
      fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 350, 'GRAD' 0, 'opsz' 24`,
    }}
  >
    {name}
  </span>
);
