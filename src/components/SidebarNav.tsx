import React from 'react';
import { useMisra } from '../context/MisraContext';
import { MISRA_IMAGES, THEME_OPTIONS } from '../data/seed';
import { ScreenId } from '../types/misra';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

export const SidebarNav: React.FC = () => {
  const {
    screen,
    navigate,
    unreadNotificationsCount,
    unreadMessagesCount,
    setSearchOpen,
    theme,
    setTheme,
    profileName,
    listeningStats,
  } = useMisra();

  const isLight = THEME_OPTIONS.find((t) => t.id === theme)?.isLight ?? true;
  const activeId: ScreenId = screen === 'poem-detail' ? 'poems' : screen === 'chat' ? 'messages' : screen;

  const primaryLinks: Array<{ id: ScreenId; label: string; icon: string; badge?: number }> = [
    { id: 'home', label: 'Ana Sayfa', icon: 'home' },
    { id: 'poems', label: 'Şiir Antolojisi', icon: 'auto_stories' },
    { id: 'magazine', label: 'Dijital Dergi', icon: 'menu_book' },
    { id: 'contests', label: 'Yarışma ve Topluluk', icon: 'diversity_3' },
  ];

  const personalLinks: Array<{ id: ScreenId; label: string; icon: string; badge?: number }> = [
    { id: 'notifications', label: 'Bildirimler', icon: 'notifications', badge: unreadNotificationsCount },
    { id: 'messages', label: 'Mesajlar', icon: 'mail', badge: unreadMessagesCount },
    { id: 'settings', label: 'Ayarlar ve Temalar', icon: 'tune' },
    { id: 'admin', label: 'Editör Masası', icon: 'dashboard' },
  ];

  const totalMinutes = Math.max(1, Math.round(listeningStats.totalSeconds / 60));

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 sticky top-0 h-screen border-r border-border-soft bg-surface/65 backdrop-blur-sm px-5 py-6 justify-between overflow-y-auto no-scrollbar">
      <div className="space-y-7">
        {/* Wordmark */}
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-left group whitespace-nowrap shrink-0"
          >
            <span className="font-headline text-[28px] font-semibold tracking-tight text-ink leading-none block">
              MİSRA
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTheme(isLight ? 'velvet-night' : 'paper-soft')}
            aria-label={isLight ? 'Gece moduna geç' : 'Gündüz moduna geç'}
            title={isLight ? 'Kadife Gece Modu' : 'Keten Kâğıt Modu'}
            className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
          >
            <Icon name={isLight ? 'dark_mode' : 'light_mode'} size={18} />
          </button>
        </div>

        {/* Search Trigger */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="w-full h-10 px-3.5 rounded-xl bg-surface-muted/80 hover:bg-surface-muted text-ink-muted text-sm flex items-center justify-between gap-2 transition-colors border border-border-soft"
        >
          <span className="flex items-center gap-2 truncate">
            <Icon name="search" size={18} />
            <span className="truncate">Şiir, şair, dize ara</span>
          </span>
          <span className="font-mono text-[11px] opacity-70 shrink-0">⌘K</span>
        </button>

        {/* Primary Compose Action */}
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="w-full h-11 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-[var(--m-shadow-soft)]"
        >
          <Icon name="edit_note" size={19} />
          <span>Yeni Eser Yaz</span>
        </button>

        {/* Primary Navigation */}
        <nav aria-label="Keşfet" className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-medium tracking-wider uppercase text-ink-muted">
            Okuma Salonu
          </p>
          {primaryLinks.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full h-10 px-3 rounded-xl flex items-center justify-between text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-accent-soft text-accent font-medium'
                    : 'text-ink-soft hover:text-ink hover:bg-surface-muted/70'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon name={item.icon} size={19} filled={active} />
                  <span className="truncate">{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Secondary Navigation */}
        <nav aria-label="Hesap" className="space-y-1 pt-2 border-t border-border-soft">
          <p className="px-3 pb-1 pt-2 text-[11px] font-medium tracking-wider uppercase text-ink-muted">
            Atölye ve İletişim
          </p>
          {personalLinks.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full h-10 px-3 rounded-xl flex items-center justify-between text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-accent-soft text-accent font-medium'
                    : 'text-ink-soft hover:text-ink hover:bg-surface-muted/70'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon name={item.icon} size={19} filled={active} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="text-xs font-mono tabular-nums text-accent font-semibold">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Quiet Listening Summary */}
      <div className="pt-5 mt-5 border-t border-border-soft space-y-3">
        <div className="px-2 flex items-center justify-between text-xs text-ink-muted">
          <span>Dinleme süresi</span>
          <span className="font-mono tabular-nums text-ink-soft">{totalMinutes} dk</span>
        </div>
        <button
          type="button"
          onClick={() => navigate('profile')}
          className={`w-full p-2 rounded-xl flex items-center gap-3 text-left transition-colors ${
            activeId === 'profile' ? 'bg-accent-soft' : 'hover:bg-surface-muted/70'
          }`}
        >
          <SafeImage
            src={MISRA_IMAGES.avatarDavut}
            alt={profileName}
            fallbackLabel={profileName}
            variant="avatar"
            className="w-9 h-9 rounded-full object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink truncate leading-tight">{profileName}</p>
            <p className="text-xs text-ink-muted truncate leading-tight mt-0.5">
              @davutkoyuncu
            </p>
          </div>
          <Icon name="chevron_right" size={18} className="text-ink-muted" />
        </button>
      </div>
    </aside>
  );
};
