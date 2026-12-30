import React, { useMemo, useRef, useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { STUDIO_COVERS, countTurkishSyllables, formatDuration } from '../data/seed';
import { ContentCategory } from '../types/misra';

const TYPES: ContentCategory[] = ['Şiir', 'Düşünce', 'Makale', 'Fotoğraf'];
const MOODS = ['Dingin ve Lirik', 'Sakin ve Düşünceli', 'Yağmurlu ve Sıcak', 'Ferah ve Umutlu'];

export const StudioScreen: React.FC = () => {
  const { draftTitle, draftText, setDraft, saveDraftNow, publishPoem, showToast } = useMisra();
  const { speakSnippet } = useAudio();

  const [title, setTitle] = useState(draftTitle);
  const [body, setBody] = useState(draftText);
  const [contentType, setContentType] = useState<ContentCategory>('Şiir');
  const [category, setCategory] = useState('Gece Şiirleri');
  const [mood, setMood] = useState(MOODS[0]);
  const [selectedCover, setSelectedCover] = useState<string>(STUDIO_COVERS[0].src);
  const [tagsInput, setTagsInput] = useState('#şiir #mısra #dingin');
  const [showHeceMeter, setShowHeceMeter] = useState(true);

  // Real microphone audio recording (optional voice poem!)
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | undefined>(undefined);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const lines = useMemo(
    () => body.split('\n').filter((l) => l.trim().length > 0),
    [body]
  );

  const stats = useMemo(() => {
    const words = body.trim() ? body.trim().split(/\s+/).length : 0;
    const stanzas = body.trim()
      ? body
          .trim()
          .split(/\n{2,}/)
          .filter((s) => s.trim().length > 0).length
      : 0;
    const syllables = lines.map((l) => countTurkishSyllables(l));
    const uniqueSyllables = Array.from(new Set(syllables));
    const meterNote =
      lines.length >= 2 && uniqueSyllables.length === 1 && uniqueSyllables[0] > 0
        ? `${uniqueSyllables[0]}'li hece ölçüsü`
        : 'Serbest ölçü';
    return { words, linesCount: lines.length, stanzas, syllables, meterNote };
  }, [body, lines]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setDraft(val, body);
  };

  const handleBodyChange = (val: string) => {
    setBody(val);
    setDraft(title, val);
  };

  const handlePreviewVoice = () => {
    if (!body.trim()) {
      showToast('Dinlemek için önce birkaç mısra yazın.');
      return;
    }
    speakSnippet(`${title ? `${title}. ` : ''}${body}`);
    showToast('Taslağınız seslendiriliyor');
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('Tarayıcınız ses kaydını desteklemiyor');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        showToast('Ses kaydınız şiire eklendi');
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      showToast('Mikrofon izni verilmedi. Türkçe seslendirme yine de aktif.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTags = tagsInput
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    publishPoem({
      title,
      body,
      type: contentType,
      category,
      mood,
      image: selectedCover,
      tags: parsedTags,
      audioBlobUrl: recordedUrl,
    });
  };

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader title="Yazma Masası" />

      <div className="w-full max-w-[1160px] mx-auto px-5 md:px-8 lg:px-10 pt-6 lg:pt-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-soft pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink-muted">Yaratıcı Atölye</p>
            <h1 className="font-headline text-3xl md:text-[38px] font-medium text-ink mt-1">
              Yazma Masası
            </h1>
            <p className="text-sm text-ink-soft mt-1">
              Hece ölçüsü sayacı, anında Türkçe sesli önizleme ve kişisel ses kaydı ile eserinizi hazırlayın.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePreviewVoice}
              className="h-10 px-4 rounded-xl bg-surface border border-border-soft hover:bg-surface-muted text-ink text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Icon name="volume_up" size={18} />
              <span>Sesli Önizle</span>
            </button>
            <button
              type="button"
              onClick={() => saveDraftNow(title, body)}
              className="h-10 px-4 rounded-xl bg-surface-muted hover:bg-border-soft text-ink text-sm font-medium transition-colors whitespace-nowrap"
            >
              Taslak Kaydet
            </button>
          </div>
        </div>

        <form onSubmit={handlePublish} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Distraction-Free Writing Sheet */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl bg-surface border border-border-soft p-6 md:p-9 space-y-5 shadow-[var(--m-shadow-soft)]">
              {/* Type Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 border-b border-border-soft">
                {TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setContentType(t)}
                    className={`h-8 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      contentType === t
                        ? 'bg-accent text-accent-ink'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Eserinizin başlığı..."
                className="w-full bg-transparent font-headline text-3xl md:text-4xl font-medium text-ink placeholder:text-ink-muted/60 outline-none"
              />

              <textarea
                rows={12}
                value={body}
                onChange={(e) => handleBodyChange(e.target.value)}
                placeholder={'İlk mısranızı buraya bırakın...\nKıtalar arasında bir boş satır bırakabilirsiniz.'}
                className="w-full bg-transparent font-headline text-[21px] leading-[1.85] text-ink-soft placeholder:text-ink-muted/50 outline-none resize-y min-h-[280px]"
              />

              {/* Subtle Bottom Metrics Strip */}
              <div className="pt-4 border-t border-border-soft flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>{stats.words} kelime</span>
                  <span aria-hidden="true">·</span>
                  <span>{stats.linesCount} mısra</span>
                  <span aria-hidden="true">·</span>
                  <span>{stats.stanzas} kıta</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-ink-soft font-medium">{stats.meterNote}</span>
                  <button
                    type="button"
                    onClick={() => setShowHeceMeter((v) => !v)}
                    className="text-accent hover:underline"
                  >
                    {showHeceMeter ? 'Hece sayacını gizle' : 'Hece sayacı'}
                  </button>
                </div>
              </div>
            </div>

            {/* Turkish Hece Ölçüsü Analysis Panel */}
            {showHeceMeter && lines.length > 0 && (
              <div className="rounded-2xl bg-surface-muted/70 border border-border-soft p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Mısra Bazında Hece Sayısı
                  </h2>
                  <span className="text-xs text-ink-soft">{stats.meterNote}</span>
                </div>
                <div className="divide-y divide-border-soft">
                  {lines.slice(0, 12).map((line, i) => (
                    <div key={i} className="py-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="font-headline text-ink-soft truncate">{line}</span>
                      <span className="font-mono text-xs tabular-nums text-accent shrink-0">
                        {stats.syllables[i]} hece
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Voice Recording, Cover & Publish Settings */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-8">
            {/* Voice Recording Card */}
            <div className="rounded-2xl bg-surface border border-border-soft p-5 space-y-3">
              <h2 className="font-headline text-xl font-medium text-ink">Kendi Sesinizle Kayıt</h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                İsterseniz şiirinizi kendi sesinizle kaydedin; okurlar doğrudan sizin sesinizden dinlesin.
              </p>

              {!recording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="w-full h-10 rounded-xl bg-surface-muted hover:bg-accent-soft text-ink hover:text-accent text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Icon name="mic" size={18} />
                  <span>{recordedUrl ? 'Yeniden Kaydet' : 'Ses Kaydı Başlat'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="w-full h-10 rounded-xl bg-danger/15 text-danger text-sm font-medium inline-flex items-center justify-center gap-2"
                >
                  <Icon name="stop_circle" size={18} filled />
                  <span className="font-mono tabular-nums">
                    Kaydı Durdur · {formatDuration(recordSeconds)}
                  </span>
                </button>
              )}

              {recordedUrl && !recording && (
                <div className="space-y-2 pt-1">
                  <audio controls src={recordedUrl} className="w-full h-9" />
                  <button
                    type="button"
                    onClick={() => setRecordedUrl(undefined)}
                    className="text-xs text-danger hover:underline"
                  >
                    Kaydı kaldır
                  </button>
                </div>
              )}
            </div>

            {/* Metadata & Cover */}
            <div className="rounded-2xl bg-surface border border-border-soft p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-muted block">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
                >
                  <option>Hasret Şiirleri</option>
                  <option>Gece Şiirleri</option>
                  <option>Doğa ve Huzur</option>
                  <option>Lirik Şiir</option>
                  <option>Düşünce Şiirleri</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-muted block">Atmosfer</label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
                >
                  {MOODS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-ink-muted block">Kapak Fotoğrafı</span>
                <div className="grid grid-cols-2 gap-2">
                  {STUDIO_COVERS.map((c) => {
                    const active = selectedCover === c.src;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCover(c.src)}
                        className={`relative rounded-xl overflow-hidden aspect-[4/3] border-2 transition-all ${
                          active ? 'border-accent' : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                      >
                        <SafeImage src={c.src} alt={c.label} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 inset-x-1 text-[10px] text-white bg-black/45 rounded px-1 py-0.5 truncate">
                          {c.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-muted block">Etiketler</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-xs text-ink outline-none focus:border-accent"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-[var(--m-shadow-soft)]"
              >
                <Icon name="publish" size={18} />
                <span>Arşivde Yayımla</span>
              </button>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
