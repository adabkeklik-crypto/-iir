import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { formatDuration } from '../data/seed';

interface ChatScreenProps {
  embedded?: boolean;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ embedded = false }) => {
  const { conversations, activeConversationId, poems, goBack, navigate, sendChatMessage } =
    useMisra();
  const { speakSnippet } = useAudio();

  const conv = conversations.find((c) => c.id === activeConversationId) || conversations[0];
  const [text, setText] = useState('');
  const [poemPickerOpen, setPoemPickerOpen] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendChatMessage(conv.id, { text: text.trim() });
    setText('');
  };

  const handlePlayVoiceNote = (msgId: string, transcript?: string) => {
    if (playingVoiceId === msgId) {
      setPlayingVoiceId(null);
      return;
    }
    setPlayingVoiceId(msgId);
    speakSnippet(
      transcript || 'Merhaba, bu şiirin sesi ve atmosferi gerçekten çok sakin ve güzel.',
      () => setPlayingVoiceId(null)
    );
  };

  return (
    <div className={`flex-1 flex flex-col ${embedded ? 'h-screen' : 'min-h-screen'}`}>
      {/* Chat Header */}
      <header className="h-16 px-4 md:px-6 border-b border-border-soft bg-surface/85 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {!embedded && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Geri dön"
              className="w-9 h-9 rounded-full flex items-center justify-center text-ink-soft hover:bg-surface-muted"
            >
              <Icon name="arrow_back" size={20} />
            </button>
          )}
          {conv.icon ? (
            <div className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0">
              <Icon name={conv.icon} size={20} />
            </div>
          ) : (
            <SafeImage
              src={conv.avatar}
              alt={conv.name}
              fallbackLabel={conv.name}
              variant="avatar"
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-medium text-ink truncate">{conv.name}</h2>
            <p className="text-xs text-ink-muted">
              {conv.online ? 'Çevrim içi' : 'Son görülme yakın zamanda'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPoemPickerOpen((v) => !v)}
          className="h-9 px-3 rounded-lg bg-surface-muted hover:bg-accent-soft text-ink-soft hover:text-accent text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Icon name="auto_stories" size={16} />
          <span>Şiir Paylaş</span>
        </button>
      </header>

      {/* Poem Share Picker */}
      {poemPickerOpen && (
        <div className="px-4 py-3 border-b border-border-soft bg-surface-muted/60 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {poems.slice(0, 4).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                sendChatMessage(conv.id, {
                  poemCard: {
                    id: p.id,
                    title: p.title,
                    quote: p.excerpt,
                    image: p.image,
                  },
                });
                setPoemPickerOpen(false);
              }}
              className="h-9 px-3 rounded-lg bg-surface border border-border-soft text-xs text-ink hover:border-accent whitespace-nowrap shrink-0"
            >
              {p.title}
            </button>
          ))}
        </div>
      )}

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-4">
        {conv.messages.map((msg) => {
          const isMe = msg.sender === 'me';
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              {msg.text && (
                <div
                  className={`max-w-[78%] md:max-w-[65%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? 'bg-accent text-accent-ink rounded-br-md'
                      : 'bg-surface border border-border-soft text-ink rounded-bl-md'
                  }`}
                >
                  {msg.text}
                </div>
              )}

              {msg.poemCard && (
                <button
                  type="button"
                  onClick={() => navigate('poem-detail', { poemId: msg.poemCard!.id })}
                  className="max-w-[290px] text-left rounded-2xl overflow-hidden bg-surface border border-border-soft shadow-[var(--m-shadow-soft)] hover:border-accent transition-colors"
                >
                  {msg.poemCard.image && (
                    <SafeImage
                      src={msg.poemCard.image}
                      alt={msg.poemCard.title}
                      className="w-full h-28 object-cover"
                    />
                  )}
                  <div className="p-3.5 space-y-1">
                    <p className="font-headline text-lg font-medium text-ink">
                      {msg.poemCard.title}
                    </p>
                    <p className="font-headline italic text-xs text-ink-soft">
                      {msg.poemCard.quote}
                    </p>
                  </div>
                </button>
              )}

              {msg.voiceNote && (
                <button
                  type="button"
                  onClick={() => handlePlayVoiceNote(msg.id, msg.voiceNote?.transcript)}
                  className={`min-w-[200px] px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-left transition-colors ${
                    isMe
                      ? 'bg-accent text-accent-ink'
                      : 'bg-surface border border-border-soft text-ink'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isMe ? 'bg-accent-ink/20' : 'bg-accent-soft text-accent'
                    }`}
                  >
                    <Icon
                      name={playingVoiceId === msg.id ? 'pause' : 'play_arrow'}
                      size={18}
                      filled
                    />
                  </div>
                  <div className="flex-1 flex items-center gap-[3px] h-5">
                    {[0.4, 0.85, 0.55, 1, 0.6, 0.8, 0.45, 0.7].map((h, i) => (
                      <span
                        key={i}
                        className={`w-[2.5px] rounded-full ${
                          isMe ? 'bg-accent-ink/80' : 'bg-accent'
                        } ${playingVoiceId === msg.id ? 'animate-misra-wave' : ''}`}
                        style={{
                          height: `${Math.round(h * 16)}px`,
                          animationDelay: `${i * 90}ms`,
                        }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] tabular-nums opacity-80">
                    {formatDuration(msg.voiceNote.durationSec)}
                  </span>
                </button>
              )}

              <span className="text-[10px] text-ink-muted mt-1 px-1">{msg.time}</span>
            </div>
          );
        })}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="p-3 md:p-4 border-t border-border-soft bg-surface/90 backdrop-blur-md flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Yumuşak bir mesaj yazın..."
          className="flex-1 h-11 px-4 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink placeholder:text-ink-muted outline-none focus:border-accent"
        />
        <button
          type="button"
          onClick={() =>
            sendChatMessage(conv.id, {
              voiceNote: {
                durationSec: 10,
                transcript: 'Selamlar, son mısranızı büyük bir keyifle okudum.',
              },
            })
          }
          aria-label="Sesli mesaj gönder"
          className="w-11 h-11 rounded-xl bg-surface-muted hover:bg-accent-soft text-ink-soft hover:text-accent flex items-center justify-center transition-colors shrink-0"
        >
          <Icon name="mic" size={20} />
        </button>
        <button
          type="submit"
          aria-label="Gönder"
          className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink flex items-center justify-center transition-colors shrink-0"
        >
          <Icon name="send" size={19} />
        </button>
      </form>
    </div>
  );
};
