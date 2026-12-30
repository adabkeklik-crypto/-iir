import React, { useEffect, useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { articleToAudioTrack } from '../utils/audioTracks';

const CATEGORIES = ['Tümü', 'İnceleme', 'Deneme', 'Kitap Değerlendirme'];

export const MagazineScreen: React.FC = () => {
  const {
    articles,
    activeArticleId,
    likedArticleIds,
    savedArticleIds,
    audioPrefs,
    toggleLikeArticle,
    toggleSaveArticle,
  } = useMisra();
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useAudio();

  const [category, setCategory] = useState('Tümü');
  const [selectedId, setSelectedId] = useState<string | null>(activeArticleId);

  useEffect(() => {
    if (activeArticleId) setSelectedId(activeArticleId);
  }, [activeArticleId]);

  const filtered = articles.filter((a) => category === 'Tümü' || a.category === category);
  const selected = articles.find((a) => a.id === selectedId) || null;
  const lead = filtered[0];
  const rest = filtered.slice(1);

  const handleListenArticle = (articleId: string) => {
    const art = articles.find((a) => a.id === articleId);
    if (!art) return;
    const track = articleToAudioTrack(art, audioPrefs.rate);
    if (currentTrack?.id === track.id) {
      togglePlayPause();
    } else {
      playTrack(track, {
        queue: articles.map((a) => articleToAudioTrack(a, audioPrefs.rate)),
      });
    }
  };

  if (selected) {
    const trackId = `article-${selected.id}`;
    const listeningThis = currentTrack?.id === trackId && isPlaying;
    const isLiked = likedArticleIds.includes(selected.id);
    const isSaved = savedArticleIds.includes(selected.id);

    return (
      <div className="flex-1 flex flex-col pb-28 lg:pb-24">
        <BrandHeader
          title="Dijital Dergi"
          showBack
          onBack={() => setSelectedId(null)}
        />

        <article className="w-full max-w-3xl mx-auto px-5 md:px-8 pt-6 lg:pt-12 space-y-8">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="hidden lg:inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors"
          >
            <Icon name="arrow_back" size={17} />
            <span>Dergiye dön</span>
          </button>

          <header className="space-y-4">
            <p className="text-xs uppercase tracking-widest text-ink-muted">
              {selected.category} · {selected.readTime}
              {selected.timeAgo ? ` · ${selected.timeAgo}` : ''}
            </p>
            <h1 className="font-headline text-3xl md:text-[44px] font-medium text-ink leading-[1.12] text-balance">
              {selected.title}
            </h1>
            <p className="text-lg text-ink-soft leading-relaxed">{selected.summary}</p>

            <div className="pt-4 border-t border-border-soft flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={selected.authorAvatar}
                  alt={selected.authorName}
                  fallbackLabel={selected.authorName}
                  variant="avatar"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span className="text-sm font-medium text-ink">{selected.authorName}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleListenArticle(selected.id)}
                  className="h-9 px-4 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Icon name={listeningThis ? 'pause' : 'volume_up'} size={17} filled={listeningThis} />
                  <span>{listeningThis ? 'Duraklat' : 'Sesli Dinle'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLikeArticle(selected.id)}
                  aria-label="Beğen"
                  className={`h-9 px-3 rounded-xl bg-surface border border-border-soft text-xs inline-flex items-center gap-1 tabular-nums ${
                    isLiked ? 'text-danger' : 'text-ink-soft'
                  }`}
                >
                  <Icon name="favorite" size={16} filled={isLiked} />
                  <span>{selected.likes}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveArticle(selected.id)}
                  aria-label="Kaydet"
                  className={`w-9 h-9 rounded-xl bg-surface border border-border-soft flex items-center justify-center ${
                    isSaved ? 'text-accent' : 'text-ink-soft'
                  }`}
                >
                  <Icon name="bookmark" size={18} filled={isSaved} />
                </button>
              </div>
            </div>
          </header>

          {selected.image && (
            <div className="rounded-2xl overflow-hidden bg-surface-muted aspect-[16/9]">
              <SafeImage
                src={selected.image}
                alt={selected.title}
                fallbackLabel={selected.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Editorial Essay Body with Drop Cap & Pull Quote */}
          <div className="space-y-6 font-headline text-[20px] leading-[1.85] text-ink-soft">
            {selected.body.map((para, i) => (
              <React.Fragment key={i}>
                <p
                  className={
                    i === 0
                      ? 'first-letter:text-5xl first-letter:font-semibold first-letter:text-ink first-letter:float-left first-letter:mr-3 first-letter:leading-[0.9] first-letter:mt-1'
                      : ''
                  }
                >
                  {para}
                </p>
                {i === 1 && selected.pullQuote && (
                  <blockquote className="my-8 py-6 border-y border-border-soft text-center italic text-2xl md:text-[26px] text-ink leading-snug max-w-2xl mx-auto">
                    “{selected.pullQuote}”
                  </blockquote>
                )}
              </React.Fragment>
            ))}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader title="Dijital Dergi" />

      <div className="w-full max-w-[1160px] mx-auto px-5 md:px-8 lg:px-10 pt-6 lg:pt-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-soft pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink-muted">
              Sayı 14 · Edebiyat ve Eleştiri
            </p>
            <h1 className="font-headline text-3xl md:text-[38px] font-medium text-ink mt-1">
              Dijital Dergi
            </h1>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`h-9 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-accent text-accent-ink'
                    : 'bg-surface border border-border-soft text-ink-soft hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tier 1: Lead Feature */}
        {lead && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 rounded-2xl overflow-hidden bg-surface border border-border-soft items-stretch shadow-[var(--m-shadow-soft)]">
            <div className="lg:col-span-7 relative min-h-[240px] lg:min-h-[360px] bg-surface-muted">
              <SafeImage
                src={lead.image}
                alt={lead.title}
                fallbackLabel={lead.title}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            </div>
            <div className="lg:col-span-5 p-7 md:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs text-ink-muted">
                  {lead.category} · {lead.readTime}
                </p>
                <h2 className="font-headline text-3xl font-medium text-ink leading-tight text-balance">
                  {lead.title}
                </h2>
                <p className="text-sm text-ink-soft leading-relaxed">{lead.summary}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedId(lead.id)}
                  className="h-10 px-5 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors"
                >
                  Yazıyı Oku
                </button>
                <button
                  type="button"
                  onClick={() => handleListenArticle(lead.id)}
                  className="h-10 px-4 rounded-xl bg-surface-muted hover:bg-border-soft text-ink text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Icon
                    name={currentTrack?.id === `article-${lead.id}` && isPlaying ? 'pause' : 'volume_up'}
                    size={17}
                  />
                  <span>Dinle</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tier 2: Secondary Features */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((art) => {
            const listeningThis = currentTrack?.id === `article-${art.id}` && isPlaying;
            return (
              <article
                key={art.id}
                className="rounded-2xl bg-surface border border-border-soft overflow-hidden flex flex-col justify-between hover:shadow-[var(--m-shadow-soft)] transition-shadow"
              >
                {art.image && (
                  <button
                    type="button"
                    onClick={() => setSelectedId(art.id)}
                    className="aspect-[16/10] w-full overflow-hidden bg-surface-muted block"
                  >
                    <SafeImage
                      src={art.image}
                      alt={art.title}
                      fallbackLabel={art.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-ink-muted">
                      {art.category} · {art.readTime}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedId(art.id)}
                      className="text-left block w-full"
                    >
                      <h3 className="font-headline text-[22px] font-medium text-ink hover:text-accent transition-colors leading-snug">
                        {art.title}
                      </h3>
                    </button>
                    <p className="text-sm text-ink-soft leading-relaxed line-clamp-3">
                      {art.summary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-border-soft flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-muted">{art.authorName}</span>
                    <button
                      type="button"
                      onClick={() => handleListenArticle(art.id)}
                      className="h-8 px-3 rounded-lg bg-accent-soft text-accent text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Icon name={listeningThis ? 'pause' : 'play_arrow'} size={15} filled />
                      <span>{listeningThis ? 'Duraklat' : 'Dinle'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
};
