import React, { useMemo, useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { useMisra } from '../context/MisraContext';
import { NotificationItem } from '../types/misra';

type FilterTab = 'all' | 'unread' | 'social' | 'events';

const ICON_MAP: Record<NotificationItem['kind'], string> = {
  like: 'favorite',
  comment: 'chat_bubble',
  repost: 'repeat',
  featured: 'auto_awesome',
  message: 'mail',
  event: 'event',
};

export const NotificationsScreen: React.FC = () => {
  const {
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    deleteNotification,
    navigate,
  } = useMisra();

  const [tab, setTab] = useState<FilterTab>('all');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (tab === 'unread') return n.unread;
      if (tab === 'social') return n.kind === 'like' || n.kind === 'comment' || n.kind === 'repost';
      if (tab === 'events') return n.kind === 'event' || n.kind === 'featured';
      return true;
    });
  }, [notifications, tab]);

  const handleOpen = (n: NotificationItem) => {
    markNotificationRead(n.id);
    if (n.targetScreen === 'poem-detail') {
      navigate('poem-detail', { poemId: n.targetId });
    } else if (n.targetScreen === 'chat') {
      navigate('chat', { conversationId: n.targetId });
    } else {
      navigate(n.targetScreen);
    }
  };

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader title="Bildirimler" />

      <div className="w-full max-w-3xl mx-auto px-5 md:px-8 pt-6 lg:pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-soft pb-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink-muted">Etkileşim Akışı</p>
            <h1 className="font-headline text-3xl font-medium text-ink mt-1">Bildirimler</h1>
          </div>
          {unreadNotificationsCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-xs font-medium text-accent hover:text-accent-hover whitespace-nowrap self-start sm:self-auto"
            >
              Tümünü okundu işaretle ({unreadNotificationsCount})
            </button>
          )}
        </div>

        {/* Segmented filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all' as FilterTab, label: 'Tümü' },
            { id: 'unread' as FilterTab, label: 'Okunmamış' },
            { id: 'social' as FilterTab, label: 'Etkileşim' },
            { id: 'events' as FilterTab, label: 'Duyurular' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-9 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                tab === item.id
                  ? 'bg-accent text-accent-ink'
                  : 'bg-surface border border-border-soft text-ink-soft hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="rounded-2xl bg-surface border border-border-soft divide-y divide-border-soft overflow-hidden">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 md:px-5 flex items-center gap-3.5 transition-colors ${
                n.unread ? 'bg-accent-soft/35' : 'hover:bg-surface-muted/40'
              }`}
            >
              <button
                type="button"
                onClick={() => handleOpen(n)}
                className="flex items-center gap-3.5 flex-1 min-w-0 text-left"
              >
                <div className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Icon name={ICON_MAP[n.kind]} size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink leading-snug">
                    {n.actorName && <span className="font-medium">{n.actorName} </span>}
                    <span className="text-ink-soft">{n.text}</span>
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {n.timeAgo}
                    {n.unread ? ' · Yeni' : ''}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => deleteNotification(n.id)}
                aria-label="Bildirimi sil"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-muted hover:text-danger hover:bg-surface-muted shrink-0"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-ink-muted">
              Bu görünümde bildirim bulunmuyor.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
