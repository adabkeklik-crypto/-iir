import React from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { AMBIENT_OPTIONS, SOFT_ACCENT_SWATCHES, THEME_OPTIONS } from '../data/seed';

export const SettingsScreen: React.FC = () => {
  const {
    theme,
    customTheme,
    audioPrefs,
    language,
    setTheme,
    updateCustomTheme,
    updateAudioPrefs,
    toggleLanguage,
    exportBackupJson,
    clearCache,
    resetDemoData,
    navigate,
  } = useMisra();
  const {
    voices,
    setAmbientMode,
    setAmbientVolume,
    setVoiceVolume,
    setRate,
    setPitch,
    setVoiceURI,
    setSleepTimer,
    speakSnippet,
  } = useAudio();

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader title="Ayarlar ve Temalar" />

      <div className="w-full max-w-[960px] mx-auto px-5 md:px-8 pt-6 lg:pt-10 space-y-10">
        <div className="border-b border-border-soft pb-6">
          <p className="text-xs uppercase tracking-widest text-ink-muted">Kişiselleştirme</p>
          <h1 className="font-headline text-3xl md:text-[38px] font-medium text-ink mt-1">
            Ayarlar ve Görünüm
          </h1>
          <p className="text-sm text-ink-soft mt-1">
            Gözü yormayan yumuşak kâğıt tonlarını ve sesli şiir okuma deneyiminizi özelleştirin.
          </p>
        </div>

        {/* Soft Theme Palette Selector */}
        <section className="space-y-4">
          <h2 className="font-headline text-2xl font-medium text-ink">Yumuşak Renk Temaları</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className={`p-4 rounded-2xl border text-left transition-all flex flex-col gap-3 ${
                    active
                      ? 'bg-surface border-accent shadow-[var(--m-shadow-soft)]'
                      : 'bg-surface/70 border-border-soft hover:border-border-strong'
                  }`}
                >
                  {/* Mini live swatch preview */}
                  <div
                    className="h-16 rounded-xl p-3 flex items-end justify-between border border-black/5"
                    style={{ backgroundColor: opt.canvasHex }}
                  >
                    <span
                      className="font-headline text-lg font-medium leading-none"
                      style={{ color: opt.inkHex }}
                    >
                      Mısra
                    </span>
                    <span
                      className="w-5 h-5 rounded-full"
                      style={{ backgroundColor: opt.accentHex }}
                    />
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-ink">{opt.name}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{opt.subtitle}</p>
                    </div>
                    {active && <Icon name="check_circle" size={18} className="text-accent" filled />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subtle accent tone & font scale */}
          <div className="p-5 rounded-2xl bg-surface border border-border-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-muted">Özel Vurgu Tonu</p>
              <div className="flex items-center gap-2.5 flex-wrap">
                {SOFT_ACCENT_SWATCHES.map((sw) => {
                  const selected = customTheme.accentHex === sw.hex;
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => updateCustomTheme({ accentHex: selected ? '' : sw.hex })}
                      title={sw.name}
                      aria-label={sw.name}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        selected ? 'ring-2 ring-offset-2 ring-ink scale-110' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-muted">Okuma Yazı Ölçeği</p>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-muted border border-border-soft">
                <button
                  type="button"
                  onClick={() => updateCustomTheme({ fontScale: 'normal' })}
                  className={`h-8 px-4 rounded-lg text-xs font-medium transition-colors ${
                    customTheme.fontScale === 'normal'
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-muted'
                  }`}
                >
                  Standart
                </button>
                <button
                  type="button"
                  onClick={() => updateCustomTheme({ fontScale: 'large' })}
                  className={`h-8 px-4 rounded-lg text-xs font-medium transition-colors ${
                    customTheme.fontScale === 'large'
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-muted'
                  }`}
                >
                  Geniş
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Audio & Turkish Voice Reading Defaults */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-2xl font-medium text-ink">Sesli Şiir Okuma Ayarları</h2>
            <button
              type="button"
              onClick={() =>
                speakSnippet('Gecenin en sessiz yerinde, kalbim yine seni aradı.')
              }
              className="h-9 px-3.5 rounded-lg bg-accent-soft text-accent text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Icon name="volume_up" size={16} />
              <span>Sesi Test Et</span>
            </button>
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-border-soft grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-muted block">Varsayılan Okuyucu Sesi</label>
              <select
                value={audioPrefs.voiceURI}
                onChange={(e) => setVoiceURI(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
              >
                <option value="">Otomatik (En İyi Türkçe Ses)</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-muted block">Varsayılan Ortam Sesi</label>
              <select
                value={audioPrefs.ambient}
                onChange={(e) =>
                  setAmbientMode(e.target.value as typeof audioPrefs.ambient, false)
                }
                className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
              >
                {AMBIENT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} — {opt.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Okuma Hızı</span>
                <span className="font-mono tabular-nums text-ink-soft">{audioPrefs.rate}x</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.35}
                step={0.05}
                value={audioPrefs.rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="w-full misra-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Ses Tonu</span>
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

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Seslendirme Düzeyi</span>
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

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Ortam Sesi Düzeyi</span>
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

            <div className="flex items-center justify-between gap-3 md:col-span-2 pt-3 border-t border-border-soft">
              <div>
                <p className="text-sm font-medium text-ink">Otomatik Sıradaki Şiire Geç</p>
                <p className="text-xs text-ink-muted">Bir şiir bittiğinde antolojideki diğer eseri başlat.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={audioPrefs.autoPlayNext}
                onClick={() => updateAudioPrefs({ autoPlayNext: !audioPrefs.autoPlayNext })}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                  audioPrefs.autoPlayNext ? 'bg-accent' : 'bg-border-strong'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    audioPrefs.autoPlayNext ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 md:col-span-2 pt-3 border-t border-border-soft">
              <div>
                <p className="text-sm font-medium text-ink">Uyku Zamanlayıcısı</p>
                <p className="text-xs text-ink-muted">Seçilen süre sonunda okuma ve ortam sesi yumuşakça kapanır.</p>
              </div>
              <select
                value={audioPrefs.sleepTimerMin}
                onChange={(e) => setSleepTimer(Number(e.target.value))}
                className="h-9 px-3 rounded-lg bg-surface-muted border border-border-soft text-xs text-ink"
              >
                <option value={0}>Kapalı</option>
                <option value={5}>5 dakika</option>
                <option value={10}>10 dakika</option>
                <option value={15}>15 dakika</option>
                <option value={30}>30 dakika</option>
              </select>
            </div>
          </div>
        </section>

        {/* Account, Archive & Utilities */}
        <section className="rounded-2xl bg-surface border border-border-soft divide-y divide-border-soft overflow-hidden">
          <button
            type="button"
            onClick={toggleLanguage}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-surface-muted/50 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-ink">Uygulama Dili</p>
              <p className="text-xs text-ink-muted">Şu an: {language === 'tr' ? 'Türkçe' : 'English'}</p>
            </div>
            <span className="text-xs font-mono text-accent uppercase">{language}</span>
          </button>

          <button
            type="button"
            onClick={exportBackupJson}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-surface-muted/50 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-ink">Kişisel Arşivi Yedekle</p>
              <p className="text-xs text-ink-muted">Kayıtlı şiirlerinizi ve kenar notlarınızı JSON olarak indirin.</p>
            </div>
            <Icon name="download" size={19} className="text-ink-muted" />
          </button>

          <button
            type="button"
            onClick={() => navigate('admin')}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-surface-muted/50 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-ink">Editör Masası</p>
              <p className="text-xs text-ink-muted">Yayın akışı, kürasyon ve yarışma yönetim paneli.</p>
            </div>
            <Icon name="arrow_forward" size={18} className="text-ink-muted" />
          </button>

          <button
            type="button"
            onClick={clearCache}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-surface-muted/50 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-ink">Önbelleği Temizle</p>
              <p className="text-xs text-ink-muted">Geçici okuma verilerini temizler.</p>
            </div>
            <Icon name="cleaning_services" size={18} className="text-ink-muted" />
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-danger/5 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-danger">Varsayılan Arşive Dön</p>
              <p className="text-xs text-ink-muted">Yerel değişiklikleri başlangıç içeriğiyle sıfırlar.</p>
            </div>
            <Icon name="restart_alt" size={19} className="text-danger" />
          </button>
        </section>
      </div>
    </div>
  );
};
