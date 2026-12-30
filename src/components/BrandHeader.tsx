import React from 'react';
import { useMisra } from '../context/MisraContext';
import { THEME_OPTIONS } from '../data/seed';
import { Icon } from './Icon';

interface BrandHeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  title,
  showBack = false,
  onBack,
  rightSlot,
}) => {
  const { navigate, goBack, setSearchOpen, theme, setTheme } = useMisra();
  const isLight = THEME_OPTIONS.find((t) => t.id === theme)?.isLight ?? true;

  const toggleSoftDayNight = () => {
    setTheme(isLight ? 'velvet-night' : 'paper-soft');
  };

  return (
    <header className="sticky top-0 z-30 lg:hidden h-14 px-4 bg-canvas/90 backdrop-blur-md border-b border-border-soft flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 min-w-0">
        {showBack ? (
          <button
            type="button"
            onClick={onBack || goBack}
            aria-label="Geri dön"
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
          >
            <Icon name="arrow_back" size={20} />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-headline text-[21px] font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 truncate"
        >
          {title || 'MİSRA'}
        </button>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {rightSlot || (
          <>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Ara"
              className="w-9 h-9 rounded-full flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
            >
              <Icon name="search" size={20} />
            </button>
            <button
              type="button"
              onClick={toggleSoftDayNight}
              aria-label={isLight ? 'Gece moduna geç' : 'Gündüz moduna geç'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
            >
              <Icon name={isLight ? 'dark_mode' : 'light_mode'} size={19} />
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              aria-label="Ayarlar"
              className="w-9 h-9 rounded-full flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
            >
              <Icon name="tune" size={19} />
            </button>
          </>
        )}
      </div>
    </header>
  );
};
