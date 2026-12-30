import React, { useMemo, useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { useMisra } from '../context/MisraContext';
import { ChatScreen } from './ChatScreen';

export const MessagesScreen: React.FC = () => {
  const { conversations, activeConversationId, navigate } = useMisra();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return conversations.filter(
      (c) =>
        !q ||
        c.name.toLocaleLowerCase('tr-TR').includes(q) ||
        c.lastMessage.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [conversations, query]);

  return (
    <div className="flex-1 flex flex-col pb-16 lg:pb-0">
      <BrandHeader title="Mesajlar" />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-56px)] lg:h-screen">
        {/* Conversation List */}
        <section className="lg:col-span-4 xl:col-span-4 border-r border-border-soft bg-surface/50 flex flex-col">
          <div className="p-5 border-b border-border-soft space-y-3">
            <h1 className="hidden lg:block font-headline text-2xl font-medium text-ink">
              Mesajlar
            </h1>
            <div className="relative">
              <Icon
                name="search"
                size={18}
                className="text-ink-muted absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Sohbetlerde ara..."
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink placeholder:text-ink-muted outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border-soft">
            {filtered.map((conv) => {
              const isSelected = activeConversationId === conv.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    if (window.innerWidth >= 1024) {
                      navigate('messages', { conversationId: conv.id });
                    } else {
                      navigate('chat', { conversationId: conv.id });
                    }
                  }}
                  className={`w-full px-5 py-4 flex items-center gap-3.5 text-left transition-colors ${
                    isSelected ? 'bg-accent-soft/60' : 'hover:bg-surface-muted/60'
                  }`}
                >
                  {conv.icon ? (
                    <div className="w-11 h-11 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0">
                      <Icon name={conv.icon} size={22} />
                    </div>
                  ) : (
                    <SafeImage
                      src={conv.avatar}
                      alt={conv.name}
                      fallbackLabel={conv.name}
                      variant="avatar"
                      className="w-11 h-11 rounded-full object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-ink truncate">{conv.name}</p>
                      <span className="text-[11px] text-ink-muted shrink-0">{conv.timeAgo}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="text-xs text-ink-soft truncate">{conv.lastMessage}</p>
                      {conv.unreadCount > 0 && (
                        <span className="text-[11px] font-mono font-semibold text-accent shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Desktop Split-Pane Active Chat */}
        <section className="hidden lg:flex lg:col-span-8 xl:col-span-8 flex-col bg-canvas">
          <ChatScreen embedded />
        </section>
      </div>
    </div>
  );
};
