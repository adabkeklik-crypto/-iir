import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { QuoteCardModal } from '../components/QuoteCardModal';
import { SafeImage } from '../components/SafeImage';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { AMBIENT_OPTIONS, formatCompactNumber, formatDuration } from '../data/seed';
import { poemToAudioTrack } from '../utils/audioTracks';

const SPEEDS = [0.75, 0.9, 1.0, 1.15, 1.3];
const SLEEP_OPTIONS = [0, 5, 10, 15, 30];

export const PoemDetailScreen: React.FC = () => {
  const {
    poems,
    activePoemId,
    likedPoemIds,
    repostedPoemIds,
    savedPoemIds,
    marginNotes,
    audioPrefs,
    goBack,
    navigate,
    toggleLikePoem,
    toggleRepostPoem,
    toggleSavePoem,
    addComment,
    toggleLikeComment,
    addMarginNote,
    deleteMarginNote,
    showToast,
  } = useMisra();

  const {
    currentTrack,
    isPlaying,
    activeLineIndex,
    elapsedSec,
    totalSec,
    voices,
    hasTurkishVoice,
    usingFallbackCadence,
    sleepRemainingSec,
    playTrack,
    togglePlayPause,
    jumpToLine,
    skipLine,
    playNextInQueue,
    playPrevInQueue,
    setAmbientMode,
    setAmbientVolume,
    setVoiceVolume,
    setRate,
    setPitch,
    setVoiceURI,
    setSleepTimer,
  } = useAudio();

  const poem = poems.find((p) => p.id === activePoemId) || poems[0];
  const isThisTrack = currentTrack?.id === poem.id;
  const isThisPlaying = isThisTrack && isPlaying;

  const [useSerif, setUseSerif] = useState(true);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [focusMode, setFocusMode] = useState(false);
  const [audioControlsExpanded, setAudioControlsExpanded] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [noteQuote, setNoteQuote] = useState('');
  const [quoteCardText, setQuoteCardText] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Track reading progress bar smoothly
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const allTracks = useMemo(
    () => poems.map((p) => poemToAudioTrack(p, audioPrefs.rate)),
    [audioPrefs.rate, poems]
  );
  const thisTrack = useMemo(
    () => poemToAudioTrack(poem, audioPrefs.rate),
    [audioPrefs.rate, poem]
  );

  // Flatten lines with global spoken index (index 0 in AudioTrack is the poem title)
  const stanzaStructure = useMemo(() => {
    let spokenIdx = 1;
    return poem.stanzas.map((stanza) =>
      stanza
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((text) => ({
          text,
          spokenIndex: spokenIdx++,
        }))
    );
  }, [poem.stanzas]);

  const poemNotes = useMemo(
    () => marginNotes.filter((n) => n.poemId === poem.id),
    [marginNotes, poem.id]
  );

  const isLiked = likedPoemIds.includes(poem.id);
  const isReposted = repostedPoemIds.includes(poem.id);
  const isSaved = savedPoemIds.includes(poem.id);

  const handlePlayOrPause = () => {
    if (isThisTrack) {
      togglePlayPause();
    } else {
      playTrack(thisTrack, { queue: allTracks, startLine: 0 });
    }
  };

  const handleLinePlay = (spokenIndex: number) => {
    if (isThisTrack) {
      jumpToLine(spokenIndex);
    } else {
      playTrack(thisTrack, { queue: allTracks, startLine: spokenIndex });
    }
  };

  const handleShare = async () => {
    const shareText = `${poem.title} — ${poem.authorName}\n\n${poem.excerpt}`;
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Şiir bağlantısı ve özeti kopyalandı');
    } catch {
      showToast('Paylaşım hazırlandı');
    }
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(poem.id, commentText);
    setCommentText('');
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addMarginNote({
      poemId: poem.id,
      poemTitle: poem.title,
      quote: noteQuote || undefined,
      note: noteInput.trim(),
    });
    setNoteInput('');
    setNoteQuote('');
  };

  const displayProgress = isThisTrack && totalSec > 0 ? (elapsedSec / totalSec) * 100 : 0;
  const poemTextClass =
    fontSize === 'lg'
      ? 'text-[24px] md:text-[27px] leading-[1.85]'
      : fontSize === 'sm'
        ? 'text-[18px] md:text-[19px] leading-[1.8]'
        : 'text-[21px] md:text-[23px] leading-[1.85]';

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      {/* Hairline Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none">
        <div
          className="h-full bg-accent transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Contextual Soft Header */}
      <header className="sticky top-0 z-30 h-14 px-4 md:px-8 bg-canvas/90 backdrop-blur-md border-b border-border-soft flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={goBack}
            aria-label="Geri dön"
            className="w-9 h-9 rounded-full flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
          >
            <Icon name="arrow_back" size={20} />
          </button>
          <span className="font-headline text-lg font-medium text-ink truncate">
            {poem.title}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setUseSerif((s) => !s)}
            aria-label="Yazı tipini değiştir"
            title={useSerif ? 'Düz yazıya geç' : 'Şiir yazı tipine geç'}
            className="h-9 px-2.5 rounded-lg text-xs font-medium text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
          >
            {useSerif ? 'Serif' : 'Sans'}
          </button>
          <button
            type="button"
            onClick={() => setFontSize((s) => (s === 'sm' ? 'md' : s === 'md' ? 'lg' : 'sm'))}
            aria-label="Yazı boyutunu değiştir"
            className="h-9 px-2.5 rounded-lg text-xs font-medium text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
          >
            {fontSize === 'sm' ? 'A-' : fontSize === 'lg' ? 'A+' : 'A'}
          </button>
          <button
            type="button"
            onClick={() => setFocusMode((f) => !f)}
            aria-label="Odak okuma modu"
            title="Odak okuma modu"
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              focusMode ? 'bg-accent-soft text-accent' : 'text-ink-soft hover:bg-surface-muted'
            }`}
          >
            <Icon name="center_focus_weak" size={19} />
          </button>
          <button
            type="button"
            onClick={() => setQuoteCardText(poem.excerpt.replace(/\.\.\.$/, ''))}
            aria-label="Dize kartı oluştur"
            title="Dize kartı oluştur"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
          >
            <Icon name="style" size={19} />
          </button>
          <button
            type="button"
            onClick={() => toggleSavePoem(poem.id)}
            aria-label="Kaydet"
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              isSaved ? 'text-accent' : 'text-ink-soft hover:text-ink hover:bg-surface-muted'
            }`}
          >
            <Icon name="bookmark" size={19} filled={isSaved} />
          </button>
        </div>
      </header>

      <div
        className={`w-full mx-auto px-5 md:px-8 pt-7 lg:pt-10 transition-all ${
          focusMode ? 'max-w-2xl' : 'max-w-[1160px]'
        }`}
      >
        <div
          className={`grid grid-cols-1 gap-8 items-start ${
            focusMode ? '' : 'lg:grid-cols-12'
          }`}
        >
          {/* Main Literary Reading & Audio Canvas */}
          <article className={focusMode ? 'space-y-8' : 'lg:col-span-8 space-y-8'}>
            {/* Poem Header */}
            <header className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span>{poem.category}</span>
                <span aria-hidden="true">·</span>
                <span>{poem.date}</span>
                <span aria-hidden="true">·</span>
                <span>{poem.reads} okuma</span>
                {poem.mood && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{poem.mood}</span>
                  </>
                )}
              </div>

              <h1
                className={`font-headline text-4xl md:text-[46px] font-medium text-ink leading-[1.1] text-balance ${
                  isThisPlaying && activeLineIndex === 0 ? 'text-accent' : ''
                }`}
              >
                {poem.title}
              </h1>

              <div className="flex items-center gap-3 pt-1">
                <SafeImage
                  src={poem.authorAvatar}
                  alt={poem.authorName}
                  fallbackLabel={poem.authorName}
                  variant="avatar"
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                />
                <div>
                  <button
                    type="button"
                    onClick={() => navigate('profile')}
                    className="text-sm font-medium text-ink hover:text-accent transition-colors leading-tight"
                  >
                    {poem.authorName}
                  </button>
                  <p className="text-xs text-ink-muted leading-tight mt-0.5">{poem.authorRole}</p>
                </div>
              </div>
            </header>

            {/* Full Interactive Audio Poetry Reading Studio */}
            <section
              aria-label="Sesli şiir okuma stüdyosu"
              className="rounded-2xl bg-surface border border-border-soft p-5 md:p-6 space-y-4 shadow-[var(--m-shadow-soft)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handlePlayOrPause}
                    aria-label={isThisPlaying ? 'Sesli okumayı duraklat' : 'Sesli okumayı başlat'}
                    className="w-12 h-12 rounded-full bg-accent hover:bg-accent-hover text-accent-ink flex items-center justify-center shadow-[var(--m-shadow-soft)] transition-transform active:scale-95 shrink-0"
                  >
                    <Icon name={isThisPlaying ? 'pause' : 'play_arrow'} size={26} filled />
                  </button>

                  <div>
                    <p className="text-sm font-medium text-ink flex items-center gap-2">
                      <span>
                        {poem.audioBlobUrl
                          ? 'Şairin Ses Kaydı'
                          : isThisPlaying
                            ? 'Sesli okunuyor...'
                            : 'Sesli Şiir Okuma'}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {usingFallbackCadence && isThisPlaying
                        ? 'Görsel eş zamanlı akış (tarayıcıda Türkçe ses yok)'
                        : hasTurkishVoice
                          ? 'Türkçe seslendirme hazır · Bir mısraya dokunarak oradan başlayın'
                          : 'Bir mısraya dokunarak eş zamanlı okumayı başlatın'}
                    </p>
                  </div>
                </div>

                {/* Line / Track transport & Waveform */}
                <div className="flex items-center gap-2">
                  {isThisPlaying && (
                    <div className="hidden sm:flex items-center gap-[3px] h-6 mr-2" aria-hidden="true">
                      {[0.4, 0.9, 0.55, 1, 0.65, 0.85, 0.45].map((h, i) => (
                        <span
                          key={i}
                          className="w-[3px] rounded-full bg-accent animate-misra-wave"
                          style={{
                            height: `${Math.round(h * 22)}px`,
                            animationDelay: `${i * 110}ms`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={playPrevInQueue}
                    aria-label="Önceki şiir"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-ink-soft hover:bg-surface-muted transition-colors"
                  >
                    <Icon name="skip_previous" size={19} />
                  </button>
                  <button
                    type="button"
                    onClick={() => skipLine(-1)}
                    aria-label="Önceki mısra"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-ink-soft hover:bg-surface-muted transition-colors"
                  >
                    <Icon name="replay_5" size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => skipLine(1)}
                    aria-label="Sonraki mısra"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-ink-soft hover:bg-surface-muted transition-colors"
                  >
                    <Icon name="forward_5" size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={playNextInQueue}
                    aria-label="Sonraki şiir"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-ink-soft hover:bg-surface-muted transition-colors"
                  >
                    <Icon name="skip_next" size={19} />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${displayProgress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-ink-muted">
                  <span>{formatDuration(isThisTrack ? elapsedSec : 0)}</span>
                  <span>
                    {sleepRemainingSec !== null
                      ? `Uyku: ${formatDuration(sleepRemainingSec)}`
                      : formatDuration(isThisTrack ? totalSec : thisTrack.estimatedDurationSec)}
                  </span>
                </div>
              </div>

              {/* Ambient Soundscape Quick Selector */}
              <div className="pt-2 border-t border-border-soft flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {AMBIENT_OPTIONS.map((opt) => {
                    const active = audioPrefs.ambient === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAmbientMode(opt.id, isThisPlaying)}
                        className={`h-8 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-accent-soft text-accent'
                            : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                        }`}
                      >
                        <Icon name={opt.icon} size={15} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setAudioControlsExpanded((v) => !v)}
                  className="text-xs font-medium text-accent hover:text-accent-hover inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Icon name="tune" size={15} />
                  <span>{audioControlsExpanded ? 'Gizle' : 'Ses Ayarları'}</span>
                </button>
              </div>

              {/* Expanded Voice & Mixer Panel */}
              {audioControlsExpanded && (
                <div className="pt-4 border-t border-border-soft grid grid-cols-1 md:grid-cols-2 gap-5 text-sm animate-misra-fade">
                  {/* Voice Selector */}
                  <div className="space-y-1.5">
                    <label htmlFor="misra-voice-select" className="text-xs font-medium text-ink-muted block">
                      Okuyucu Sesi
                    </label>
                    <select
                      id="misra-voice-select"
                      value={audioPrefs.voiceURI}
                      onChange={(e) => setVoiceURI(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-surface-muted border border-border-soft text-xs text-ink outline-none focus:border-accent"
                    >
                      <option value="">Otomatik (En İyi Türkçe Ses)</option>
                      {voices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Speed Chips */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-ink-muted block">Okuma Hızı</span>
                    <div className="flex items-center gap-1">
                      {SPEEDS.map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setRate(sp)}
                          className={`flex-1 h-9 rounded-lg font-mono text-xs tabular-nums transition-colors ${
                            Math.abs(audioPrefs.rate - sp) < 0.01
                              ? 'bg-accent text-accent-ink font-medium'
                              : 'bg-surface-muted text-ink-soft hover:text-ink'
                          }`}
                        >
                          {sp}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Voice Volume */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-ink-muted">Seslendirme düzeyi</span>
                      <span className="font-mono tabular-nums text-ink-soft">
                        {Math.round(audioPrefs.voiceVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={audioPrefs.voiceVolume}
                      onChange={(e) => setVoiceVolume(parseFloat(e.target.value))}
                      className="w-full misra-slider"
                    />
                  </div>

                  {/* Ambient Volume */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-ink-muted">Ortam sesi düzeyi</span>
                      <span className="font-mono tabular-nums text-ink-soft">
                        {Math.round(audioPrefs.ambientVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={audioPrefs.ambientVolume}
                      onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                      className="w-full misra-slider"
                    />
                  </div>

                  {/* Pitch */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-ink-muted">Ses tonu (derin / yumuşak)</span>
                      <span className="font-mono tabular-nums text-ink-soft">
                        {audioPrefs.pitch.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.25}
                      step={0.05}
                      value={audioPrefs.pitch}
                      onChange={(e) => setPitch(parseFloat(e.target.value))}
                      className="w-full misra-slider"
                    />
                  </div>

                  {/* Sleep Timer */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-ink-muted block">Uyku Zamanlayıcısı</span>
                    <div className="flex items-center gap-1">
                      {SLEEP_OPTIONS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setSleepTimer(m)}
                          className={`flex-1 h-9 rounded-lg text-xs transition-colors ${
                            audioPrefs.sleepTimerMin === m
                              ? 'bg-accent text-accent-ink font-medium'
                              : 'bg-surface-muted text-ink-soft hover:text-ink'
                          }`}
                        >
                          {m === 0 ? 'Kapalı' : `${m}dk`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Poem Cover Image */}
            {poem.image && !focusMode && (
              <figure className="space-y-2">
                <div className="rounded-2xl overflow-hidden bg-surface-muted aspect-[16/9]">
                  <SafeImage
                    src={poem.image}
                    alt={poem.imageAlt || poem.title}
                    fallbackLabel={poem.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                {poem.imageAlt && (
                  <figcaption className="text-xs font-headline italic text-ink-muted text-center">
                    {poem.imageAlt}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Interactive Synchronized Poem Stanzas */}
            <section
              aria-label="Şiir metni"
              className={`rounded-2xl bg-surface border border-border-soft px-6 py-9 md:px-12 md:py-12 space-y-8 ${
                useSerif ? 'font-headline' : 'font-body'
              }`}
            >
              {stanzaStructure.map((lines, sIdx) => (
                <div key={sIdx} className="space-y-2">
                  {lines.map((line) => {
                    const isActive = isThisTrack && activeLineIndex === line.spokenIndex;
                    return (
                      <div
                        key={line.spokenIndex}
                        className={`group relative flex items-start justify-between gap-3 rounded-xl px-3.5 py-1.5 -mx-3.5 transition-colors duration-200 ${
                          isActive
                            ? 'bg-highlight text-ink font-medium'
                            : 'text-ink-soft hover:bg-surface-muted/60 hover:text-ink'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleLinePlay(line.spokenIndex)}
                          className={`text-left flex-1 ${poemTextClass}`}
                        >
                          {line.text}
                        </button>

                        <div
                          className={`flex items-center gap-0.5 pt-1.5 transition-opacity shrink-0 ${
                            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleLinePlay(line.spokenIndex)}
                            title="Bu mısradan sesli dinle"
                            aria-label="Bu mısradan dinle"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-accent hover:bg-accent-soft"
                          >
                            <Icon name="play_arrow" size={16} filled />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNoteQuote(line.text);
                              setNoteInput('');
                            }}
                            title="Bu mısraya kenar notu ekle"
                            aria-label="Not ekle"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-elevated"
                          >
                            <Icon name="sticky_note_2" size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuoteCardText(line.text)}
                            title="Bu dizeyi kart yap"
                            aria-label="Kart yap"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-elevated"
                          >
                            <Icon name="style" size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

              {/* Subtle Poem Footer Signature & Tags */}
              <div className="pt-6 border-t border-border-soft flex flex-wrap items-center justify-between gap-4 font-body">
                <p className="text-xs text-ink-muted">
                  {(poem.tags || ['#şiir', '#mısra']).join('  ')}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleLikePoem(poem.id)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                      isLiked
                        ? 'bg-danger/10 text-danger'
                        : 'bg-surface-muted text-ink-soft hover:text-ink'
                    }`}
                  >
                    <Icon name="favorite" size={16} filled={isLiked} />
                    <span>{formatCompactNumber(poem.likes)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleRepostPoem(poem.id)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                      isReposted
                        ? 'bg-accent-soft text-accent'
                        : 'bg-surface-muted text-ink-soft hover:text-ink'
                    }`}
                  >
                    <Icon name="repeat" size={16} />
                    <span>{formatCompactNumber(poem.reposts)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="h-9 px-3.5 rounded-lg bg-surface-muted text-ink-soft hover:text-ink text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Icon name="share" size={16} />
                    <span>Paylaş</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Comments Thread */}
            {!focusMode && (
              <section className="space-y-5 pt-2">
                <h2 className="font-headline text-2xl font-medium text-ink">
                  Okur Yorumları ({poem.comments.length})
                </h2>

                <form onSubmit={handleSubmitComment} className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Bu şiir sizde ne uyandırdı?"
                    className="flex-1 h-11 px-4 rounded-xl bg-surface border border-border-soft text-sm text-ink placeholder:text-ink-muted outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium shrink-0 transition-colors"
                  >
                    Gönder
                  </button>
                </form>

                <div className="divide-y divide-border-soft">
                  {poem.comments.map((c) => (
                    <div key={c.id} className="py-4 flex gap-3">
                      <SafeImage
                        src={c.authorAvatar}
                        alt={c.authorName}
                        fallbackLabel={c.authorName}
                        variant="avatar"
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-ink">
                            {c.authorName}{' '}
                            <span className="text-xs font-normal text-ink-muted">· {c.time}</span>
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleLikeComment(poem.id, c.id)}
                            className={`text-xs flex items-center gap-1 tabular-nums ${
                              c.liked ? 'text-danger' : 'text-ink-muted hover:text-ink'
                            }`}
                          >
                            <Icon name="favorite" size={14} filled={c.liked} />
                            <span>{c.likes}</span>
                          </button>
                        </div>
                        <p className="text-sm text-ink-soft leading-relaxed">{c.text}</p>
                      </div>
                    </div>
                  ))}
                  {poem.comments.length === 0 && (
                    <p className="py-6 text-sm text-ink-muted text-center">
                      İlk yorumu siz bırakın.
                    </p>
                  )}
                </div>
              </section>
            )}
          </article>

          {/* Right Margin Column: Personal Notes & Related Poems */}
          {!focusMode && (
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
              {/* Personal Margin Notes */}
              <div className="rounded-2xl bg-surface border border-border-soft p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-xl font-medium text-ink">Kenar Notlarım</h2>
                  <span className="text-xs font-mono tabular-nums text-ink-muted">
                    {poemNotes.length}
                  </span>
                </div>

                <form onSubmit={handleSaveNote} className="space-y-2.5">
                  {noteQuote && (
                    <div className="p-2.5 rounded-lg bg-highlight text-xs font-headline italic text-ink flex items-start justify-between gap-2">
                      <span>“{noteQuote}”</span>
                      <button
                        type="button"
                        onClick={() => setNoteQuote('')}
                        aria-label="Alıntıyı kaldır"
                        className="text-ink-muted hover:text-ink shrink-0"
                      >
                        <Icon name="close" size={14} />
                      </button>
                    </div>
                  )}
                  <textarea
                    rows={2}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Kişisel bir not veya hissinizi bırakın..."
                    className="w-full rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink placeholder:text-ink-muted outline-none resize-none border border-border-soft focus:border-accent"
                  />
                  <button
                    type="submit"
                    className="w-full h-9 rounded-lg bg-surface-muted hover:bg-accent hover:text-accent-ink text-ink text-xs font-medium transition-colors"
                  >
                    Notu Kaydet
                  </button>
                </form>

                {poemNotes.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-border-soft">
                    {poemNotes.map((mn) => (
                      <div key={mn.id} className="space-y-1 text-xs">
                        {mn.quote && (
                          <p className="font-headline italic text-ink-soft">“{mn.quote}”</p>
                        )}
                        <p className="text-ink leading-relaxed">{mn.note}</p>
                        <div className="flex items-center justify-between text-ink-muted pt-0.5">
                          <span>{mn.createdAt}</span>
                          <button
                            type="button"
                            onClick={() => deleteMarginNote(mn.id)}
                            className="hover:text-danger transition-colors"
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Next Poems */}
              <div className="rounded-2xl bg-surface border border-border-soft p-5 space-y-3">
                <h2 className="font-headline text-xl font-medium text-ink">Sıradaki Şiirler</h2>
                <div className="divide-y divide-border-soft">
                  {poems
                    .filter((p) => p.id !== poem.id)
                    .slice(0, 3)
                    .map((other) => (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => navigate('poem-detail', { poemId: other.id })}
                        className="w-full py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-left group"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-headline text-lg text-ink group-hover:text-accent truncate transition-colors">
                            {other.title}
                          </p>
                          <p className="text-xs text-ink-muted truncate">
                            {other.authorName} · {formatDuration(other.audioDurationSec)}
                          </p>
                        </div>
                        <Icon name="arrow_forward" size={16} className="text-ink-muted group-hover:text-accent" />
                      </button>
                    ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      <QuoteCardModal
        open={Boolean(quoteCardText)}
        onClose={() => setQuoteCardText(null)}
        title={poem.title}
        author={poem.authorName}
        quote={quoteCardText || ''}
      />
    </div>
  );
};
