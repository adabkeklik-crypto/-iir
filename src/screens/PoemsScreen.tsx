import React, { useMemo, useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { formatCompactNumber, formatDuration } from '../data/seed';
import { poemToAudioTrack } from '../utils/audioTracks';

const CATEGORIES = [
  'Tümü',
  'Hasret Şiirleri',
  'Gece Şiirleri',
  'Doğa ve Huzur',
  'Lirik Şiir',
  'Düşünce Şiirleri',
];

type SortKey = 'featured' | 'likes' | 'newest' | 'short';

export const PoemsScreen: React.FC = () => {
  const { poems, likedPoemIds, savedPoemIds, audioPrefs, navigate, toggleLikePoem, toggleSavePoem } =
    useMisra();
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useAudio();

  const [category, setCategory] = useState('Tümü');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    const list = poems.filter((p) => {
      const catOk = category === 'Tümü' || p.category === category;
      const qOk =
        !q ||
        p.title.toLocaleLowerCase('tr-TR').includes(q) ||
        p.authorName.toLocaleLowerCase('tr-TR').includes(q) ||
        p.excerpt.toLocaleLowerCase('tr-TR').includes(q);
      return catOk && qOk;
    });

    if (sortBy === 'likes') return [...list].sort((a, b) => b.likes - a.likes);
    if (sortBy === 'short') return [...list].sort((a, b) => a.audioDurationSec - b.audioDurationSec);
    if (sortBy === 'newest') return [...list].reverse();
    return list;
  }, [category, poems, query, sortBy]);

  const queueTracks = useMemo(
    () => filtered.map((p) => poemToAudioTrack(p, audioPrefs.rate)),
    [audioPrefs.rate, filtered]
  );

  const handlePlayAll = () => {
    if (queueTracks.length === 0) return;
    playTrack(queueTracks[0], { queue: queueTracks, startLine: 0 });
  };

  const handleTogglePoem = (id: string) => {
    const track = queueTracks.find((t) => t.id === id);
    if (!track) return;
    if (currentTrack?.id === id) {
      togglePlayPause();
    } else {
      playTrack(track, { queue: queueTracks, startLine: 0 });
    }
  };

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader title="Şiir Antolojisi" />

      <div className="w-full max-w-[1160px] mx-auto px-5 md:px-8 lg:px-10 pt-6 lg:pt-10 space-y-8">
        {/* Heading & Play All Action */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-soft pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink-muted">
              Sesli ve Yazılı Arşiv
            </p>
            <h1 className="font-headline text-3xl md:text-[38px] font-medium text-ink mt-1">
              Şiir Antolojisi
            </h1>
            <p className="text-sm text-ink-soft mt-1.5 max-w-xl">
              Herhangi bir eseri tek dokunuşla Türkçe sesli dinleyebilir veya tüm listeyi kesintisiz sırayla oynatabilirsiniz.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePlayAll}
            disabled={queueTracks.length === 0}
            className="h-11 px-5 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 text-accent-ink text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Icon name="playlist_play" size={22} />
            <span>Tümünü Sırayla Dinle ({queueTracks.length})</span>
          </button>
        </div>

        {/* Filter & Sort Toolbar */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search input */}
            <div className="relative flex-1 max-w-md">
              <Icon
                name="search"
                size={18}
                className="text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Antoloji içinde ara..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-surface border border-border-soft text-sm text-ink placeholder:text-ink-muted outline-none focus:border-accent"
              />
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sıralama ölçütü"
                className="h-10 px-3 rounded-xl bg-surface border border-border-soft text-sm text-ink outline-none focus:border-accent"
              >
                <option value="featured">Öne Çıkanlar</option>
                <option value="likes">En Çok Beğenilen</option>
                <option value="newest">En Yeniler</option>
                <option value="short">En Kısa Dinleme</option>
              </select>

              <div className="flex items-center p-1 rounded-xl bg-surface-muted border border-border-soft">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Izgara görünümü"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    viewMode === 'grid' ? 'bg-surface-elevated text-ink shadow-xs' : 'text-ink-muted'
                  }`}
                >
                  <Icon name="grid_view" size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="Liste görünümü"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    viewMode === 'list' ? 'bg-surface-elevated text-ink shadow-xs' : 'text-ink-muted'
                  }`}
                >
                  <Icon name="view_agenda" size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive category segmented bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-accent text-accent-ink'
                      : 'bg-surface border border-border-soft text-ink-soft hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Anthology Content */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center rounded-2xl bg-surface border border-border-soft space-y-2">
            <p className="font-headline text-2xl text-ink">Eşleşen şiir bulunamadı</p>
            <p className="text-sm text-ink-muted">Farklı bir kategori veya arama kelimesi deneyin.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((poem) => {
              const playingThis = currentTrack?.id === poem.id && isPlaying;
              const isLiked = likedPoemIds.includes(poem.id);
              const isSaved = savedPoemIds.includes(poem.id);
              return (
                <article
                  key={poem.id}
                  className={`flex flex-col rounded-2xl bg-surface border overflow-hidden transition-all duration-200 hover:shadow-[var(--m-shadow-soft)] ${
                    playingThis ? 'border-accent/50' : 'border-border-soft'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => navigate('poem-detail', { poemId: poem.id })}
                    className="aspect-[16/10] w-full overflow-hidden bg-surface-muted block"
                  >
                    <SafeImage
                      src={poem.image}
                      alt={poem.imageAlt || poem.title}
                      fallbackLabel={poem.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs text-ink-muted">
                        {poem.category} · {formatDuration(poem.audioDurationSec)}
                        {poem.audioBlobUrl ? ' · Ses Kayıtlı' : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('poem-detail', { poemId: poem.id })}
                        className="text-left block w-full"
                      >
                        <h2 className="font-headline text-[22px] font-medium text-ink hover:text-accent transition-colors leading-snug">
                          {poem.title}
                        </h2>
                      </button>
                      <p className="text-sm italic text-ink-soft line-clamp-2 leading-relaxed">
                        {poem.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-border-soft flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePoem(poem.id)}
                        className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          playingThis
                            ? 'bg-accent text-accent-ink'
                            : 'bg-accent-soft text-accent hover:bg-accent hover:text-accent-ink'
                        }`}
                      >
                        <Icon name={playingThis ? 'pause' : 'play_arrow'} size={17} filled />
                        <span>{playingThis ? 'Çalıyor' : 'Sesli Dinle'}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleLikePoem(poem.id)}
                          aria-label="Beğen"
                          className={`h-8 px-2 rounded-lg text-xs flex items-center gap-1 tabular-nums ${
                            isLiked ? 'text-danger' : 'text-ink-muted hover:text-ink'
                          }`}
                        >
                          <Icon name="favorite" size={16} filled={isLiked} />
                          <span>{formatCompactNumber(poem.likes)}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSavePoem(poem.id)}
                          aria-label="Kaydet"
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            isSaved ? 'text-accent' : 'text-ink-muted hover:text-ink'
                          }`}
                        >
                          <Icon name="bookmark" size={17} filled={isSaved} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface border border-border-soft divide-y divide-border-soft overflow-hidden">
            {filtered.map((poem, idx) => {
              const playingThis = currentTrack?.id === poem.id && isPlaying;
              return (
                <div
                  key={poem.id}
                  className={`p-4 md:px-6 flex items-center gap-4 transition-colors ${
                    playingThis ? 'bg-accent-soft/45' : 'hover:bg-surface-muted/50'
                  }`}
                >
                  <span className="hidden sm:inline w-6 font-mono text-xs tabular-nums text-ink-muted">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTogglePoem(poem.id)}
                    aria-label={`${poem.title} oynat`}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      playingThis
                        ? 'bg-accent text-accent-ink'
                        : 'bg-accent-soft text-accent hover:bg-accent hover:text-accent-ink'
                    }`}
                  >
                    <Icon name={playingThis ? 'pause' : 'play_arrow'} size={20} filled />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('poem-detail', { poemId: poem.id })}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h2 className="font-headline text-xl font-medium text-ink truncate">
                      {poem.title}
                    </h2>
                    <p className="text-xs text-ink-muted truncate mt-0.5">
                      {poem.authorName} · {poem.category} · {poem.reads} okuma
                    </p>
                  </button>
                  <span className="font-mono text-xs tabular-nums text-ink-muted shrink-0">
                    {formatDuration(poem.audioDurationSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSavePoem(poem.id)}
                    aria-label="Kaydet"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      savedPoemIds.includes(poem.id) ? 'text-accent' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Icon name="bookmark" size={18} filled={savedPoemIds.includes(poem.id)} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
