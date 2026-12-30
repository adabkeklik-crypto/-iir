import React, { useEffect, useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { QuoteCardModal } from '../components/QuoteCardModal';
import { SafeImage } from '../components/SafeImage';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import {
  AMBIENT_OPTIONS,
  MISRA_IMAGES,
  QUOTE_SLIDES,
  formatCompactNumber,
  formatDuration,
} from '../data/seed';
import { StoryItem } from '../types/misra';
import { poemToAudioTrack } from '../utils/audioTracks';

export const HomeScreen: React.FC = () => {
  const {
    poems,
    articles,
    stories,
    likedPoemIds,
    savedPoemIds,
    audioPrefs,
    navigate,
    toggleLikePoem,
    toggleSavePoem,
    markStoryRead,
  } = useMisra();
  const { currentTrack, isPlaying, playTrack, togglePlayPause, setAmbientMode, speakSnippet } =
    useAudio();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [cardQuote, setCardQuote] = useState<{ title: string; author: string; quote: string } | null>(
    null
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setQuoteIdx((i) => (i + 1) % QUOTE_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(t);
  }, []);

  const heroPoem = poems[0];
  const heroTrackActive = currentTrack?.id === heroPoem?.id && isPlaying;
  const allTracks = poems.map((p) => poemToAudioTrack(p, audioPrefs.rate));
  const currentSlide = QUOTE_SLIDES[quoteIdx];

  const handlePlayPoem = (poemId: string) => {
    const target = poems.find((p) => p.id === poemId);
    if (!target) return;
    if (currentTrack?.id === target.id) {
      togglePlayPause();
    } else {
      playTrack(poemToAudioTrack(target, audioPrefs.rate), { queue: allTracks });
    }
  };

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader />

      <div className="w-full max-w-[1160px] mx-auto px-5 md:px-8 lg:px-10 pt-6 lg:pt-10 space-y-12">
        {/* Quiet Editorial Intro + Ambient Shortcut */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-soft pb-6">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-ink-muted">
              Sayı 14 · Bahar Seçkisi
            </p>
            <h1 className="font-headline text-3xl md:text-[40px] font-medium text-ink leading-tight mt-1 text-balance">
              Sözün dinginliğine hoş geldiniz
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0 overflow-x-auto no-scrollbar">
            {AMBIENT_OPTIONS.slice(0, 4).map((opt) => {
              const selected = audioPrefs.ambient === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAmbientMode(opt.id, opt.id !== 'off')}
                  className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 border ${
                    selected
                      ? 'bg-accent-soft border-accent/30 text-accent'
                      : 'bg-surface border-border-soft text-ink-soft hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  <Icon name={opt.icon} size={15} />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero Feature — 2-column balanced editorial split */}
        {heroPoem && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 rounded-2xl overflow-hidden bg-surface border border-border-soft shadow-[var(--m-shadow-soft)] items-stretch">
            <div className="lg:col-span-7 relative min-h-[260px] lg:min-h-[400px] overflow-hidden">
              <SafeImage
                src={heroPoem.image || MISRA_IMAGES.heroMoonlitMist}
                alt={heroPoem.imageAlt || heroPoem.title}
                fallbackLabel={heroPoem.title}
                className="w-full h-full object-cover lg:absolute lg:inset-0 transition-transform duration-700 hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white/95">
                <p className="text-xs tracking-wide">
                  {heroPoem.category} · {heroPoem.reads} okuma
                </p>
                <span className="font-mono text-xs tabular-nums">
                  {formatDuration(heroPoem.audioDurationSec)}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 p-7 md:p-9 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-ink-muted">
                  <span>{heroPoem.badge || 'Günün Seçimi'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{heroPoem.date}</span>
                </div>

                <h2 className="font-headline text-3xl md:text-[36px] font-medium text-ink leading-[1.12] text-balance">
                  {heroPoem.title}
                </h2>

                <p className="font-headline italic text-lg md:text-[19px] text-ink-soft leading-relaxed">
                  {heroPoem.stanzas[0]?.split('\n').slice(0, 3).map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                </p>

                <div className="flex items-center gap-3 pt-1">
                  <SafeImage
                    src={heroPoem.authorAvatar}
                    alt={heroPoem.authorName}
                    fallbackLabel={heroPoem.authorName}
                    variant="avatar"
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <p className="text-sm font-medium text-ink leading-tight">
                      {heroPoem.authorName}
                    </p>
                    <p className="text-xs text-ink-muted leading-tight mt-0.5">
                      {heroPoem.authorRole}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handlePlayPoem(heroPoem.id)}
                  className="h-11 px-5 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Icon name={heroTrackActive ? 'pause' : 'play_arrow'} size={20} filled />
                  <span>{heroTrackActive ? 'Duraklat' : 'Sesli Dinle'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('poem-detail', { poemId: heroPoem.id })}
                  className="h-11 px-5 rounded-xl bg-surface-muted hover:bg-border-soft text-ink text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Şiiri Oku</span>
                  <Icon name="arrow_forward" size={17} />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Daily Whispers / Stories Row */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-medium text-ink">Günün Fısıltıları</h2>
            <span className="text-xs text-ink-muted">Dinlemek için dokunun</span>
          </div>
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-1">
            {stories.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  markStoryRead(story.id);
                  setActiveStory(story);
                }}
                className="flex flex-col items-center gap-2 shrink-0 group text-center w-[76px]"
              >
                <div
                  className={`p-[2.5px] rounded-full transition-colors ${
                    story.unread ? 'bg-accent' : 'bg-border-strong/60'
                  }`}
                >
                  <div className="p-[2px] rounded-full bg-canvas">
                    <SafeImage
                      src={story.avatar}
                      alt={story.authorName}
                      fallbackLabel={story.authorName}
                      variant="avatar"
                      className="w-14 h-14 rounded-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <span className="text-xs text-ink-soft group-hover:text-ink truncate w-full">
                  {story.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Sesli Şiir Antolojisi — Quick Audio Grid */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4 border-b border-border-soft pb-3">
            <div>
              <h2 className="font-headline text-2xl font-medium text-ink">Sesli Antoloji</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Türkçe sesli okuma ve yumuşak ortam sesi eşliğinde dinleyin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('poems')}
              className="text-sm text-accent hover:text-accent-hover font-medium whitespace-nowrap shrink-0"
            >
              Tümünü gör
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {poems.slice(1, 4).map((poem) => {
              const isThisPlaying = currentTrack?.id === poem.id && isPlaying;
              const isLiked = likedPoemIds.includes(poem.id);
              const isSaved = savedPoemIds.includes(poem.id);
              return (
                <article
                  key={poem.id}
                  className="group flex flex-col rounded-2xl bg-surface border border-border-soft overflow-hidden transition-shadow duration-200 hover:shadow-[var(--m-shadow-soft)]"
                >
                  <button
                    type="button"
                    onClick={() => navigate('poem-detail', { poemId: poem.id })}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted"
                  >
                    <SafeImage
                      src={poem.image}
                      alt={poem.imageAlt || poem.title}
                      fallbackLabel={poem.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs text-ink-muted">
                        {poem.category} · {formatDuration(poem.audioDurationSec)}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('poem-detail', { poemId: poem.id })}
                        className="text-left block w-full"
                      >
                        <h3 className="font-headline text-[22px] font-medium text-ink group-hover:text-accent transition-colors leading-snug">
                          {poem.title}
                        </h3>
                      </button>
                      <p className="text-sm text-ink-soft italic line-clamp-2 leading-relaxed">
                        {poem.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-border-soft flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={() => handlePlayPoem(poem.id)}
                          aria-label={`${poem.title} sesli dinle`}
                          className={`h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                            isThisPlaying
                              ? 'bg-accent text-accent-ink'
                              : 'bg-accent-soft text-accent hover:bg-accent hover:text-accent-ink'
                          }`}
                        >
                          <Icon name={isThisPlaying ? 'pause' : 'play_arrow'} size={16} filled />
                          <span>{isThisPlaying ? 'Duraklat' : 'Dinle'}</span>
                        </button>
                        <span className="text-xs text-ink-muted truncate">{poem.authorName}</span>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleLikePoem(poem.id)}
                          aria-label="Beğen"
                          className={`h-8 px-2 rounded-lg text-xs flex items-center gap-1 transition-colors tabular-nums ${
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
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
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
        </section>

        {/* Quiet Quote Carousel Band */}
        <section className="rounded-2xl bg-surface-muted/70 border border-border-soft px-6 py-10 md:px-14 md:py-12 text-center space-y-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-ink-muted">Günün Dizesi</p>
          <blockquote className="font-headline italic text-2xl md:text-[32px] text-ink leading-snug max-w-2xl mx-auto text-balance">
            {currentSlide.quote}
          </blockquote>
          <p className="text-sm text-ink-soft">— {currentSlide.author}</p>

          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => speakSnippet(currentSlide.quote)}
              className="h-9 px-3.5 rounded-lg bg-surface hover:bg-surface-elevated border border-border-soft text-xs font-medium text-ink-soft hover:text-ink inline-flex items-center gap-1.5 transition-colors"
            >
              <Icon name="volume_up" size={16} />
              <span>Seslendir</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setCardQuote({
                  title: 'Günün Dizesi',
                  author: currentSlide.author,
                  quote: currentSlide.quote.replace(/^[“"]|[”"]$/g, ''),
                })
              }
              className="h-9 px-3.5 rounded-lg bg-surface hover:bg-surface-elevated border border-border-soft text-xs font-medium text-ink-soft hover:text-ink inline-flex items-center gap-1.5 transition-colors"
            >
              <Icon name="style" size={16} />
              <span>Dize Kartı Yap</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 pt-2">
            {QUOTE_SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setQuoteIdx(i)}
                aria-label={`${i + 1}. alıntı`}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  i === quoteIdx ? 'w-6 bg-accent' : 'w-1.5 bg-border-strong hover:bg-ink-muted'
                }`}
              />
            ))}
          </div>
        </section>

        {/* Two-Column Journal & Recent Readings */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Featured Journal Essays */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-end justify-between border-b border-border-soft pb-3">
              <h2 className="font-headline text-2xl font-medium text-ink">Dijital Dergiden</h2>
              <button
                type="button"
                onClick={() => navigate('magazine')}
                className="text-sm text-accent hover:text-accent-hover font-medium whitespace-nowrap"
              >
                Dergiyi aç
              </button>
            </div>
            <div className="divide-y divide-border-soft">
              {articles.slice(0, 3).map((art) => (
                <article
                  key={art.id}
                  onClick={() => navigate('magazine', { articleId: art.id })}
                  className="py-5 first:pt-1 flex gap-4 md:gap-5 cursor-pointer group"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-xs text-ink-muted">
                      {art.category} · {art.readTime}
                    </p>
                    <h3 className="font-headline text-xl font-medium text-ink group-hover:text-accent transition-colors leading-snug">
                      {art.title}
                    </h3>
                    <p className="text-sm text-ink-soft line-clamp-2 leading-relaxed">
                      {art.summary}
                    </p>
                    <p className="text-xs text-ink-muted pt-1">{art.authorName}</p>
                  </div>
                  {art.image && (
                    <SafeImage
                      src={art.image}
                      alt={art.title}
                      fallbackLabel={art.title}
                      className="hidden sm:block w-28 h-24 rounded-xl object-cover shrink-0 bg-surface-muted"
                    />
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Community & Writing Prompt */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-end justify-between border-b border-border-soft pb-3">
              <h2 className="font-headline text-2xl font-medium text-ink">Yeni Eklenenler</h2>
              <button
                type="button"
                onClick={() => navigate('poems')}
                className="text-sm text-accent hover:text-accent-hover font-medium whitespace-nowrap"
              >
                Arşiv
              </button>
            </div>

            <div className="space-y-3">
              {poems.slice(4).map((poem) => (
                <div
                  key={poem.id}
                  className="p-4 rounded-xl bg-surface border border-border-soft flex items-center justify-between gap-3 hover:border-border-strong transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => navigate('poem-detail', { poemId: poem.id })}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="font-headline text-lg font-medium text-ink truncate">
                      {poem.title}
                    </p>
                    <p className="text-xs text-ink-muted truncate mt-0.5">
                      {poem.authorName} · {poem.mood || poem.category}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayPoem(poem.id)}
                    aria-label={`${poem.title} dinle`}
                    className="w-9 h-9 rounded-full bg-accent-soft text-accent hover:bg-accent hover:text-accent-ink flex items-center justify-center transition-colors shrink-0"
                  >
                    <Icon
                      name={currentTrack?.id === poem.id && isPlaying ? 'pause' : 'play_arrow'}
                      size={19}
                      filled
                    />
                  </button>
                </div>
              ))}
            </div>

            {/* Quiet Invitation to Write */}
            <div className="p-6 rounded-2xl bg-surface-muted/80 border border-border-soft space-y-3">
              <h3 className="font-headline text-xl font-medium text-ink">
                Kendi mısranızı paylaşın
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed">
                Hece ölçüsü sayacı, anında sesli önizleme ve kişisel ses kaydı ile sade yazma masası sizi bekliyor.
              </p>
              <button
                type="button"
                onClick={() => navigate('studio')}
                className="h-10 px-4 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Icon name="edit_note" size={18} />
                <span>Yazma Masasını Aç</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Story Quote Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-[75] bg-ink/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-surface-elevated border border-border-soft shadow-[var(--m-shadow-lift)] p-7 space-y-5 text-center animate-misra-fade"
          >
            <div className="flex flex-col items-center gap-2">
              <SafeImage
                src={activeStory.avatar}
                alt={activeStory.authorName}
                fallbackLabel={activeStory.authorName}
                variant="avatar"
                className="w-16 h-16 rounded-full object-cover"
              />
              <p className="text-sm font-medium text-ink">{activeStory.authorName}</p>
              <p className="text-xs text-ink-muted">{activeStory.timeAgo}</p>
            </div>

            <p className="font-headline italic text-2xl text-ink leading-relaxed">
              {activeStory.quote}
            </p>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  speakSnippet(activeStory.quote);
                }}
                className="flex-1 h-10 rounded-xl bg-surface-muted text-ink text-sm font-medium inline-flex items-center justify-center gap-1.5"
              >
                <Icon name="volume_up" size={17} />
                <span>Dinle</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = activeStory.poemId;
                  setActiveStory(null);
                  navigate('poem-detail', { poemId: target });
                }}
                className="flex-1 h-10 rounded-xl bg-accent text-accent-ink text-sm font-medium inline-flex items-center justify-center gap-1.5"
              >
                <span>Şiire Git</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <QuoteCardModal
        open={Boolean(cardQuote)}
        onClose={() => setCardQuote(null)}
        title={cardQuote?.title || ''}
        author={cardQuote?.author || ''}
        quote={cardQuote?.quote || ''}
      />
    </div>
  );
};
