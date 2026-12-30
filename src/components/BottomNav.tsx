import React from 'react';
import { useMisra } from '../context/MisraContext';
import { ScreenId } from '../types/misra';
import { Icon } from './Icon';

const ITEMS: Array<{ id: ScreenId; label: string; icon: string }> = [
  { id: 'home', label: 'Anasayfa', icon: 'home' },
  { id: 'poems', label: 'Antoloji', icon: 'auto_stories' },
  { id: 'studio', label: 'Yaz', icon: 'edit_note' },
  { id: 'magazine', label: 'Dergi', icon: 'menu_book' },
  { id: 'profile', label: 'Profil', icon: 'person' },
];

export const BottomNav: React.FC = () => {
  const { screen, navigate } = useMisra();

  const activeId: ScreenId =
    screen === 'poem-detail'
      ? 'poems'
      : screen === 'settings' || screen === 'notifications' || screen === 'messages'
        ? 'profile'
        : screen;

  return (
    <nav
      aria-label="Ana gezinme"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-surface/95 backdrop-blur-md border-t border-border-soft px-2 flex items-center justify-around"
    >
      {ITEMS.map((item) => {
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            aria-current={active ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 min-w-[60px] h-12 rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              active ? 'text-accent' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Icon name={item.icon} size={22} filled={active} />
            <span className={`text-[11px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
