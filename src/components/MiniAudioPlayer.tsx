import React, { useState } from 'react';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { AMBIENT_OPTIONS, formatDuration } from '../data/seed';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

export const MiniAudioPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    activeLineIndex,
    elapsedSec,
    totalSec,
    ambientActive,
    miniPlayerDismissed,
    togglePlayPause,
    playNextInQueue,
    playPrevInQueue,
    setAmbientMode,
    dismissMiniPlayer,
    usingFallbackCadence,
  } = useAudio();
  const { navigate, screen, audioPrefs } = useMisra();
  const [ambientMenuOpen, setAmbientMenuOpen] = useState(false);

  if (!currentTrack || miniPlayerDismissed) return null;

  // Hide full mini player when already inside the same poem's full audio detail studio
  const isSamePoemOpen =
    screen === 'poem-detail' && currentTrack.kind === 'poem';
  if (isSamePoemOpen) return null;

  const progressPct = totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0;
  const activeLine = currentTrack.lines[activeLineIndex] || currentTrack.title;

  const openSource = () => {
    if (currentTrack.kind === 'poem') {
      navigate('poem-detail', { poemId: currentTrack.id });
    } else {
      navigate('magazine', { articleId: currentTrack.id.replace(/^article-/, '') });
    }
  };

  return (
    <div className="fixed bottom-[68px] lg:bottom-5 left-3 right-3 lg:left-[calc(16rem+1.5rem)] xl:left-[calc(18rem+1.5rem)] lg:right-6 z-40 max-w-4xl lg:mx-auto animate-misra-fade">
      {/* Ambient popover */}
      {ambientMenuOpen && (
        <div className="mb-2 ml-auto w-64 rounded-2xl bg-surface-elevated border border-border-soft shadow-[var(--m-shadow-lift)] p-3 space-y-1.5">
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-xs font-medium text-ink-muted">Arka Plan Atmosferi</span>
            <button
              type="button"
              onClick={() => setAmbientMenuOpen(false)}
              className="text-ink-muted hover:text-ink"
              aria-label="Kapat"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
          {AMBIENT_OPTIONS.map((opt) => {
            const active = audioPrefs.ambient === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setAmbientMode(opt.id, true);
                  setAmbientMenuOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-accent-soft text-accent font-medium'
                    : 'text-ink-soft hover:bg-surface-muted'
                }`}
              >
                <Icon name={opt.icon} size={17} />
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl bg-surface-elevated/95 backdrop-blur-md border border-border-soft shadow-[var(--m-shadow-lift)]">
        {/* Progress hairline */}
        <div className="h-[2px] w-full bg-border-soft">
          <div
            className="h-full bg-accent transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="px-3.5 py-2.5 flex items-center gap-3">
          {/* Cover */}
          <button
            type="button"
            onClick={openSource}
            className="shrink-0 relative w-11 h-11 rounded-xl overflow-hidden"
            aria-label={`${currentTrack.title} eserini aç`}
          >
            <SafeImage
              src={currentTrack.cover}
              alt={currentTrack.title}
              fallbackLabel={currentTrack.title}
              className="w-full h-full object-cover"
            />
          </button>

          {/* Info & active spoken line */}
          <button type="button" onClick={openSource} className="min-w-0 flex-1 text-left">
            <div className="flex items-center gap-2">
              <p className="font-headline text-[15px] font-semibold text-ink truncate leading-tight">
                {currentTrack.title}
              </p>
              <span className="hidden sm:inline text-xs text-ink-muted shrink-0">
                · {currentTrack.authorName}
              </span>
            </div>
            <p className="text-xs text-ink-muted truncate mt-0.5 italic">
              {isPlaying && activeLine !== currentTrack.title
                ? `“${activeLine}”`
                : usingFallbackCadence
                  ? 'Eş zamanlı okuma modu aktif'
                  : currentTrack.authorName}
            </p>
          </button>

          {/* Subtle waveform when playing */}
          {isPlaying && (
            <div className="hidden sm:flex items-center gap-[3px] h-5 shrink-0" aria-hidden="true">
              {[0.5, 0.9, 0.65, 1, 0.55].map((h, i) => (
                <span
                  key={i}
                  className="w-[2.5px] rounded-full bg-accent animate-misra-wave"
                  style={{
                    height: `${Math.round(h * 18)}px`,
                    animationDelay: `${i * 120}ms`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Time */}
          <span className="hidden md:inline font-mono text-[11px] tabular-nums text-ink-muted shrink-0">
            {formatDuration(elapsedSec)} / {formatDuration(totalSec)}
          </span>

          {/* Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={playPrevInQueue}
              aria-label="Önceki eser"
              className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
            >
              <Icon name="skip_previous" size={19} />
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Duraklat' : 'Dinle'}
              className="w-9 h-9 rounded-full bg-accent hover:bg-accent-hover text-accent-ink flex items-center justify-center transition-colors"
            >
              <Icon name={isPlaying ? 'pause' : 'play_arrow'} size={20} filled />
            </button>
            <button
              type="button"
              onClick={playNextInQueue}
              aria-label="Sonraki eser"
              className="w-8 h-8 rounded-full flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface-muted transition-colors"
            >
              <Icon name="skip_next" size={19} />
            </button>
            <button
              type="button"
              onClick={() => setAmbientMenuOpen((v) => !v)}
              aria-label="Arka plan sesi"
              title="Arka plan atmosferi"
              className={`hidden sm:flex w-8 h-8 rounded-full items-center justify-center transition-colors ${
                ambientActive !== 'off'
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
              }`}
            >
              <Icon name="graphic_eq" size={18} />
            </button>
            <button
              type="button"
              onClick={dismissMiniPlayer}
              aria-label="Oynatıcıyı kapat"
              className="w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
            >
              <Icon name="close" size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
