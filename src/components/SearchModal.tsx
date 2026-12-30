import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { poemToAudioTrack } from '../utils/audioTracks';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, poems, articles, navigate, audioPrefs } = useMisra();
  const { playTrack } = useAudio();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    const matchPoems = poems.filter(
      (p) =>
        !q ||
        p.title.toLocaleLowerCase('tr-TR').includes(q) ||
        p.authorName.toLocaleLowerCase('tr-TR').includes(q) ||
        p.excerpt.toLocaleLowerCase('tr-TR').includes(q) ||
        p.stanzas.some((s) => s.toLocaleLowerCase('tr-TR').includes(q)) ||
        (p.tags || []).some((t) => t.toLocaleLowerCase('tr-TR').includes(q))
    );
    const matchArticles = articles.filter(
      (a) =>
        !q ||
        a.title.toLocaleLowerCase('tr-TR').includes(q) ||
        a.summary.toLocaleLowerCase('tr-TR').includes(q) ||
        a.authorName.toLocaleLowerCase('tr-TR').includes(q)
    );
    return { poems: matchPoems.slice(0, 6), articles: matchArticles.slice(0, 4) };
  }, [articles, poems, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-ink/30 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="MİSRA içinde ara"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-surface-elevated border border-border-soft shadow-[var(--m-shadow-lift)] overflow-hidden animate-misra-fade"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border-soft">
          <Icon name="search" size={20} className="text-ink-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Şiir, dize, şair veya makale ara..."
            className="flex-1 bg-transparent text-ink placeholder:text-ink-muted text-[15px] outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="text-xs font-mono text-ink-muted hover:text-ink px-2 py-1 rounded-md bg-surface-muted"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {results.poems.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Şiirler
              </p>
              {results.poems.map((poem) => (
                <div
                  key={poem.id}
                  className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-surface-muted transition-colors group"
                >
                  <SafeImage
                    src={poem.image}
                    alt={poem.title}
                    fallbackLabel={poem.title}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigate('poem-detail', { poemId: poem.id });
                      setSearchOpen(false);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="font-headline text-[16px] font-semibold text-ink truncate">
                      {poem.title}
                    </p>
                    <p className="text-xs text-ink-muted truncate">
                      {poem.authorName} · {poem.category}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTrack(poemToAudioTrack(poem, audioPrefs.rate), {
                        queue: poems.map((p) => poemToAudioTrack(p, audioPrefs.rate)),
                      });
                      setSearchOpen(false);
                    }}
                    aria-label={`${poem.title} şiirini sesli dinle`}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-accent hover:bg-accent-soft transition-colors"
                  >
                    <Icon name="play_arrow" size={19} filled />
                  </button>
                </div>
              ))}
            </div>
          )}

          {results.articles.length > 0 && (
            <div className="space-y-1 pt-2 border-t border-border-soft">
              <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Dijital Dergi ve Makaleler
              </p>
              {results.articles.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => {
                    navigate('magazine', { articleId: art.id });
                    setSearchOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-surface-muted transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
                    <Icon name="menu_book" size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-headline text-[15px] font-semibold text-ink truncate">
                      {art.title}
                    </p>
                    <p className="text-xs text-ink-muted truncate">
                      {art.authorName} · {art.readTime}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.poems.length === 0 && results.articles.length === 0 && (
            <div className="py-10 text-center text-sm text-ink-muted">
              “{query}” ile eşleşen bir eser veya yazı bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
