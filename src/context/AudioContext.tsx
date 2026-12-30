import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { estimateAudioDurationSec } from '../data/seed';
import { AmbientSoundId, AudioTrack } from '../types/misra';
import { ambientAudio } from '../utils/ambientAudio';
import { useMisra } from './MisraContext';

interface AudioContextValue {
  currentTrack: AudioTrack | null;
  queue: AudioTrack[];
  isPlaying: boolean;
  isPaused: boolean;
  activeLineIndex: number;
  elapsedSec: number;
  totalSec: number;
  voices: SpeechSynthesisVoice[];
  hasTurkishVoice: boolean;
  speechSupported: boolean;
  usingFallbackCadence: boolean;
  sleepRemainingSec: number | null;
  ambientActive: AmbientSoundId;
  miniPlayerDismissed: boolean;
  playTrack: (track: AudioTrack, opts?: { queue?: AudioTrack[]; startLine?: number }) => void;
  togglePlayPause: () => void;
  stopPlayback: () => void;
  jumpToLine: (lineIndex: number) => void;
  skipLine: (delta: number) => void;
  playNextInQueue: () => void;
  playPrevInQueue: () => void;
  setAmbientMode: (mode: AmbientSoundId, keepPlayingStandalone?: boolean) => void;
  setAmbientVolume: (vol: number) => void;
  setVoiceVolume: (vol: number) => void;
  setRate: (rate: number) => void;
  setPitch: (pitch: number) => void;
  setVoiceURI: (uri: string) => void;
  setSleepTimer: (minutes: number) => void;
  speakSnippet: (text: string, onDone?: () => void) => void;
  dismissMiniPlayer: () => void;
}

const AudioEngineContext = createContext<AudioContextValue | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { audioPrefs, updateAudioPrefs, recordListeningTick, showToast } = useMisra();

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [queue, setQueue] = useState<AudioTrack[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeLineIndex, setActiveLineIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalSec, setTotalSec] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [usingFallbackCadence, setUsingFallbackCadence] = useState(false);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const [ambientActive, setAmbientActive] = useState<AmbientSoundId>('off');
  const [miniPlayerDismissed, setMiniPlayerDismissed] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  // Refs for fresh values inside speech/timer callbacks
  const trackRef = useRef<AudioTrack | null>(null);
  const queueRef = useRef<AudioTrack[]>([]);
  const prefsRef = useRef(audioPrefs);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const isPlayingRef = useRef(false);
  const activeLineRef = useRef(0);
  const sessionTokenRef = useRef(0);
  const fallbackTimerRef = useRef<number | null>(null);
  const pauseBetweenLinesRef = useRef<number | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const playTrackRef = useRef<
    ((track: AudioTrack, opts?: { queue?: AudioTrack[]; startLine?: number }) => void) | null
  >(null);

  useEffect(() => {
    trackRef.current = currentTrack;
  }, [currentTrack]);
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);
  useEffect(() => {
    prefsRef.current = audioPrefs;
  }, [audioPrefs]);
  useEffect(() => {
    voicesRef.current = voices;
  }, [voices]);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    activeLineRef.current = activeLineIndex;
  }, [activeLineIndex]);

  // Load available browser TTS voices (prioritize Turkish tr-TR)
  useEffect(() => {
    if (!speechSupported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        const sorted = [...list].sort((a, b) => {
          const aTr = a.lang.toLowerCase().startsWith('tr') ? 0 : 1;
          const bTr = b.lang.toLowerCase().startsWith('tr') ? 0 : 1;
          if (aTr !== bTr) return aTr - bTr;
          return a.name.localeCompare(b.name, 'tr');
        });
        setVoices(sorted);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [speechSupported]);

  const hasTurkishVoice = useMemo(
    () => voices.some((v) => v.lang.toLowerCase().startsWith('tr')),
    [voices]
  );

  const pickBestVoice = useCallback((): SpeechSynthesisVoice | null => {
    const list = voicesRef.current;
    if (list.length === 0) return null;
    if (prefsRef.current.voiceURI) {
      const matched = list.find((v) => v.voiceURI === prefsRef.current.voiceURI);
      if (matched) return matched;
    }
    const trNatural = list.find(
      (v) =>
        v.lang.toLowerCase().startsWith('tr') &&
        (v.name.toLowerCase().includes('natural') ||
          v.name.toLowerCase().includes('emel') ||
          v.name.toLowerCase().includes('ahmet') ||
          v.name.toLowerCase().includes('google') ||
          v.name.toLowerCase().includes('yelda'))
    );
    if (trNatural) return trNatural;
    return list.find((v) => v.lang.toLowerCase().startsWith('tr')) || list[0];
  }, []);

  const clearTimers = useCallback(() => {
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (pauseBetweenLinesRef.current) {
      window.clearTimeout(pauseBetweenLinesRef.current);
      pauseBetweenLinesRef.current = null;
    }
  }, []);

  const cancelAllSpeechAndAudio = useCallback(() => {
    sessionTokenRef.current += 1;
    clearTimers();
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
    if (customAudioRef.current) {
      try {
        customAudioRef.current.pause();
        customAudioRef.current = null;
      } catch {
        /* ignore */
      }
    }
  }, [clearTimers, speechSupported]);

  const computeElapsedForLine = useCallback((lines: string[], lineIdx: number, total: number) => {
    if (lines.length === 0) return 0;
    const clamped = Math.max(0, Math.min(lines.length, lineIdx));
    const totalChars = lines.reduce((sum, l) => sum + Math.max(8, l.length), 0);
    const doneChars = lines.slice(0, clamped).reduce((sum, l) => sum + Math.max(8, l.length), 0);
    return Math.round((doneChars / Math.max(1, totalChars)) * total);
  }, []);

  const handleTrackComplete = useCallback(
    (token: number) => {
      if (token !== sessionTokenRef.current) return;
      const track = trackRef.current;
      const q = queueRef.current;
      if (track && prefsRef.current.autoPlayNext && q.length > 1) {
        const idx = q.findIndex((item) => item.id === track.id);
        if (idx >= 0 && idx + 1 < q.length) {
          playTrackRef.current?.(q[idx + 1], { queue: q, startLine: 0 });
          return;
        }
      }
      setIsPlaying(false);
      setIsPaused(false);
      setActiveLineIndex(0);
      setElapsedSec(0);
      ambientAudio.stop();
      setAmbientActive('off');
    },
    []
  );

  const speakLineAt = useCallback(
    (track: AudioTrack, lineIdx: number, token: number) => {
      if (token !== sessionTokenRef.current) return;
      if (lineIdx >= track.lines.length) {
        handleTrackComplete(token);
        return;
      }

      const line = track.lines[lineIdx].trim();
      setActiveLineIndex(lineIdx);
      const estTotal = estimateAudioDurationSec(track.lines, prefsRef.current.rate);
      setTotalSec(estTotal);
      setElapsedSec(computeElapsedForLine(track.lines, lineIdx, estTotal));

      if (!line) {
        pauseBetweenLinesRef.current = window.setTimeout(() => {
          speakLineAt(track, lineIdx + 1, token);
        }, 420);
        return;
      }

      const startVisualFallback = () => {
        if (token !== sessionTokenRef.current) return;
        setUsingFallbackCadence(true);
        const words = line.split(/\s+/).filter(Boolean).length;
        const ms = Math.max(1600, Math.round(((words / 1.9) * 1000) / Math.max(0.5, prefsRef.current.rate)));
        fallbackTimerRef.current = window.setTimeout(() => {
          speakLineAt(track, lineIdx + 1, token);
        }, ms);
      };

      if (!speechSupported) {
        startVisualFallback();
        return;
      }

      try {
        const utter = new SpeechSynthesisUtterance(line);
        const chosen = pickBestVoice();
        if (chosen) {
          utter.voice = chosen;
          utter.lang = chosen.lang || 'tr-TR';
        } else {
          utter.lang = 'tr-TR';
        }
        utter.rate = Math.max(0.6, Math.min(1.5, prefsRef.current.rate));
        utter.pitch = Math.max(0.6, Math.min(1.4, prefsRef.current.pitch));
        utter.volume = Math.max(0, Math.min(1, prefsRef.current.voiceVolume));

        let settled = false;
        const safetyWatchdog = window.setTimeout(() => {
          // If browser speechSynthesis silently hangs without firing onstart/onend
          if (!settled && token === sessionTokenRef.current) {
            settled = true;
            startVisualFallback();
          }
        }, 12000);

        utter.onstart = () => {
          if (token === sessionTokenRef.current) {
            setUsingFallbackCadence(false);
          }
        };

        utter.onend = () => {
          window.clearTimeout(safetyWatchdog);
          if (settled || token !== sessionTokenRef.current) return;
          settled = true;
          const isStanzaBreak = line.endsWith('.') || line.endsWith('...') || line.endsWith('!');
          const pauseMs = Math.round((isStanzaBreak ? 680 : 380) / Math.max(0.65, prefsRef.current.rate));
          pauseBetweenLinesRef.current = window.setTimeout(() => {
            speakLineAt(track, lineIdx + 1, token);
          }, pauseMs);
        };

        utter.onerror = (ev) => {
          window.clearTimeout(safetyWatchdog);
          if (settled || token !== sessionTokenRef.current) return;
          settled = true;
          if (ev.error === 'interrupted' || ev.error === 'canceled') return;
          startVisualFallback();
        };

        window.speechSynthesis.speak(utter);
      } catch {
        startVisualFallback();
      }
    },
    [computeElapsedForLine, handleTrackComplete, pickBestVoice, speechSupported]
  );

  const playTrack = useCallback(
    (track: AudioTrack, opts?: { queue?: AudioTrack[]; startLine?: number }) => {
      cancelAllSpeechAndAudio();
      const token = sessionTokenRef.current;
      const startLine = Math.max(0, Math.min(track.lines.length - 1, opts?.startLine ?? 0));

      setMiniPlayerDismissed(false);
      setCurrentTrack(track);
      if (opts?.queue && opts.queue.length > 0) {
        setQueue(opts.queue);
      } else {
        setQueue((prev) => (prev.some((q) => q.id === track.id) ? prev : [track, ...prev]));
      }

      setIsPlaying(true);
      setIsPaused(false);
      setActiveLineIndex(startLine);

      // Start preferred ambient background soundscape if enabled
      if (prefsRef.current.ambient !== 'off') {
        ambientAudio.start(prefsRef.current.ambient, prefsRef.current.ambientVolume);
        setAmbientActive(prefsRef.current.ambient);
      }

      if (prefsRef.current.sleepTimerMin > 0 && sleepRemainingSec === null) {
        setSleepRemainingSec(prefsRef.current.sleepTimerMin * 60);
      }

      // If this poem has a real user-recorded audio file, play it directly
      if (track.audioBlobUrl && startLine === 0) {
        const audio = new Audio(track.audioBlobUrl);
        audio.volume = prefsRef.current.voiceVolume;
        audio.playbackRate = prefsRef.current.rate;
        customAudioRef.current = audio;
        setUsingFallbackCadence(false);

        audio.ontimeupdate = () => {
          if (token !== sessionTokenRef.current) return;
          setElapsedSec(audio.currentTime);
          if (audio.duration && Number.isFinite(audio.duration)) {
            setTotalSec(Math.round(audio.duration));
            const ratio = audio.currentTime / audio.duration;
            const approxLine = Math.min(
              track.lines.length - 1,
              Math.floor(ratio * track.lines.length)
            );
            setActiveLineIndex(approxLine);
          }
        };
        audio.onended = () => handleTrackComplete(token);
        audio.onerror = () => {
          customAudioRef.current = null;
          speakLineAt(track, 0, token);
        };
        audio.play().catch(() => {
          customAudioRef.current = null;
          speakLineAt(track, 0, token);
        });
        return;
      }

      speakLineAt(track, startLine, token);
    },
    [cancelAllSpeechAndAudio, handleTrackComplete, sleepRemainingSec, speakLineAt]
  );

  useEffect(() => {
    playTrackRef.current = playTrack;
  }, [playTrack]);

  const stopPlayback = useCallback(() => {
    cancelAllSpeechAndAudio();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveLineIndex(0);
    setElapsedSec(0);
    setSleepRemainingSec(null);
    ambientAudio.stop();
    setAmbientActive('off');
  }, [cancelAllSpeechAndAudio]);

  const togglePlayPause = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    if (isPlaying) {
      // Pause
      if (customAudioRef.current) {
        customAudioRef.current.pause();
      } else {
        // Cancel current speech cleanly so resuming restarts exact current line reliably across browsers
        cancelAllSpeechAndAudio();
      }
      setIsPlaying(false);
      setIsPaused(true);
      ambientAudio.stop();
      setAmbientActive('off');
      return;
    }

    // Resume
    setIsPlaying(true);
    setIsPaused(false);
    if (prefsRef.current.ambient !== 'off') {
      ambientAudio.start(prefsRef.current.ambient, prefsRef.current.ambientVolume);
      setAmbientActive(prefsRef.current.ambient);
    }

    if (customAudioRef.current) {
      customAudioRef.current.play().catch(() => {});
      return;
    }

    const token = sessionTokenRef.current;
    speakLineAt(track, activeLineRef.current, token);
  }, [cancelAllSpeechAndAudio, isPlaying, speakLineAt]);

  const jumpToLine = useCallback(
    (lineIndex: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(track.lines.length - 1, lineIndex));
      cancelAllSpeechAndAudio();
      const token = sessionTokenRef.current;
      setMiniPlayerDismissed(false);
      setActiveLineIndex(clamped);
      setIsPlaying(true);
      setIsPaused(false);
      if (prefsRef.current.ambient !== 'off') {
        ambientAudio.start(prefsRef.current.ambient, prefsRef.current.ambientVolume);
        setAmbientActive(prefsRef.current.ambient);
      }
      speakLineAt(track, clamped, token);
    },
    [cancelAllSpeechAndAudio, speakLineAt]
  );

  const skipLine = useCallback(
    (delta: number) => {
      const track = trackRef.current;
      if (!track) return;
      const next = Math.max(0, Math.min(track.lines.length - 1, activeLineRef.current + delta));
      jumpToLine(next);
    },
    [jumpToLine]
  );

  const playNextInQueue = useCallback(() => {
    const track = trackRef.current;
    const q = queueRef.current;
    if (!track || q.length === 0) return;
    const idx = q.findIndex((item) => item.id === track.id);
    const next = q[(idx + 1) % q.length];
    if (next) playTrack(next, { queue: q, startLine: 0 });
  }, [playTrack]);

  const playPrevInQueue = useCallback(() => {
    const track = trackRef.current;
    const q = queueRef.current;
    if (!track || q.length === 0) return;
    const idx = q.findIndex((item) => item.id === track.id);
    const prev = q[(idx - 1 + q.length) % q.length];
    if (prev) playTrack(prev, { queue: q, startLine: 0 });
  }, [playTrack]);

  const setAmbientMode = useCallback(
    (mode: AmbientSoundId, keepPlayingStandalone = false) => {
      updateAudioPrefs({ ambient: mode });
      if (mode === 'off') {
        ambientAudio.stop();
        setAmbientActive('off');
      } else if (isPlayingRef.current || keepPlayingStandalone) {
        ambientAudio.start(mode, prefsRef.current.ambientVolume);
        setAmbientActive(mode);
      }
    },
    [updateAudioPrefs]
  );

  const setAmbientVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(1, vol));
      updateAudioPrefs({ ambientVolume: clamped });
      ambientAudio.setVolume(clamped);
    },
    [updateAudioPrefs]
  );

  const setVoiceVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(1, vol));
      updateAudioPrefs({ voiceVolume: clamped });
      if (customAudioRef.current) customAudioRef.current.volume = clamped;
    },
    [updateAudioPrefs]
  );

  const setRate = useCallback(
    (rate: number) => {
      const clamped = Math.max(0.6, Math.min(1.5, Number(rate.toFixed(2))));
      updateAudioPrefs({ rate: clamped });
      if (customAudioRef.current) customAudioRef.current.playbackRate = clamped;
      if (trackRef.current) {
        setTotalSec(estimateAudioDurationSec(trackRef.current.lines, clamped));
      }
    },
    [updateAudioPrefs]
  );

  const setPitch = useCallback(
    (pitch: number) => {
      const clamped = Math.max(0.7, Math.min(1.3, Number(pitch.toFixed(2))));
      updateAudioPrefs({ pitch: clamped });
    },
    [updateAudioPrefs]
  );

  const setVoiceURI = useCallback(
    (voiceURI: string) => {
      updateAudioPrefs({ voiceURI });
    },
    [updateAudioPrefs]
  );

  const setSleepTimer = useCallback(
    (minutes: number) => {
      updateAudioPrefs({ sleepTimerMin: minutes });
      if (minutes <= 0) {
        setSleepRemainingSec(null);
        showToast('Uyku zamanlayıcısı kapatıldı');
      } else {
        setSleepRemainingSec(minutes * 60);
        showToast(`Uyku zamanlayıcısı: ${minutes} dk.`);
      }
    },
    [showToast, updateAudioPrefs]
  );

  const speakSnippet = useCallback(
    (text: string, onDone?: () => void) => {
      if (!speechSupported || !text.trim()) {
        onDone?.();
        return;
      }
      cancelAllSpeechAndAudio();
      setIsPlaying(false);
      try {
        const utter = new SpeechSynthesisUtterance(text);
        const chosen = pickBestVoice();
        if (chosen) {
          utter.voice = chosen;
          utter.lang = chosen.lang || 'tr-TR';
        } else {
          utter.lang = 'tr-TR';
        }
        utter.rate = prefsRef.current.rate;
        utter.pitch = prefsRef.current.pitch;
        utter.volume = prefsRef.current.voiceVolume;
        utter.onend = () => onDone?.();
        utter.onerror = () => onDone?.();
        window.speechSynthesis.speak(utter);
      } catch {
        onDone?.();
      }
    },
    [cancelAllSpeechAndAudio, pickBestVoice, speechSupported]
  );

  const dismissMiniPlayer = useCallback(() => {
    stopPlayback();
    setCurrentTrack(null);
    setMiniPlayerDismissed(true);
  }, [stopPlayback]);

  // Smooth elapsed timer + sleep timer + real listening stat tracker
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => (totalSec > 0 ? Math.min(totalSec, prev + 1) : prev + 1));
      recordListeningTick(1);
      setSleepRemainingSec((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, recordListeningTick, totalSec]);

  // Handle sleep timer expiry cleanly outside state updaters
  useEffect(() => {
    if (sleepRemainingSec === 0 && isPlaying) {
      stopPlayback();
      showToast('Uyku zamanlayıcısı sona erdi. İyi geceler.');
    }
  }, [isPlaying, showToast, sleepRemainingSec, stopPlayback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAllSpeechAndAudio();
      ambientAudio.stop();
    };
  }, [cancelAllSpeechAndAudio]);

  const value = useMemo<AudioContextValue>(
    () => ({
      currentTrack,
      queue,
      isPlaying,
      isPaused,
      activeLineIndex,
      elapsedSec,
      totalSec,
      voices,
      hasTurkishVoice,
      speechSupported,
      usingFallbackCadence,
      sleepRemainingSec,
      ambientActive,
      miniPlayerDismissed,
      playTrack,
      togglePlayPause,
      stopPlayback,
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
      speakSnippet,
      dismissMiniPlayer,
    }),
    [
      activeLineIndex,
      ambientActive,
      currentTrack,
      dismissMiniPlayer,
      elapsedSec,
      hasTurkishVoice,
      isPaused,
      isPlaying,
      jumpToLine,
      miniPlayerDismissed,
      playNextInQueue,
      playPrevInQueue,
      playTrack,
      queue,
      setAmbientMode,
      setAmbientVolume,
      setPitch,
      setRate,
      setSleepTimer,
      setVoiceURI,
      setVoiceVolume,
      skipLine,
      sleepRemainingSec,
      speakSnippet,
      speechSupported,
      stopPlayback,
      togglePlayPause,
      totalSec,
      usingFallbackCadence,
      voices,
    ]
  );

  return <AudioEngineContext.Provider value={value}>{children}</AudioEngineContext.Provider>;
};

export const useAudio = (): AudioContextValue => {
  const ctx = useContext(AudioEngineContext);
  if (!ctx) throw new Error('useAudio must be used within AudioProvider');
  return ctx;
};
