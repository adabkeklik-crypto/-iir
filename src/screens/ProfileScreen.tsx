import React, { useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { useAudio } from '../context/AudioContext';
import { useMisra } from '../context/MisraContext';
import { MISRA_IMAGES, formatDuration } from '../data/seed';
import { poemToAudioTrack } from '../utils/audioTracks';

type ProfileTab = 'works' | 'saved' | 'notes' | 'reposts';

export const ProfileScreen: React.FC = () => {
  const {
    profileName,
    profileBio,
    poems,
    savedPoemIds,
    repostedPoemIds,
    marginNotes,
    listeningStats,
    audioPrefs,
    navigate,
    updateProfileName,
    updateProfileBio,
    deleteMarginNote,
  } = useMisra();
  const { playTrack, currentTrack, isPlaying, togglePlayPause } = useAudio();

  const [tab, setTab] = useState<ProfileTab>('works');
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(profileName);
  const [bioDraft, setBioDraft] = useState(profileBio);

  const myWorks = poems.filter((p) => p.authorId === 'davut' || p.isUserCreated);
  const savedPoems = poems.filter((p) => savedPoemIds.includes(p.id));
  const repostedPoems = poems.filter((p) => repostedPoemIds.includes(p.id));
  const listeningMins = Math.max(1, Math.round(listeningStats.totalSeconds / 60));

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileName(nameDraft);
    updateProfileBio(bioDraft);
    setEditing(false);
  };

  const renderPoemList = (list: typeof poems, emptyText: string) => {
    if (list.length === 0) {
      return (
        <div className="py-12 rounded-2xl bg-surface border border-border-soft text-center text-sm text-ink-muted">
          {emptyText}
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {list.map((poem) => {
          const playingThis = currentTrack?.id === poem.id && isPlaying;
          return (
            <div
              key={poem.id}
              className="p-5 rounded-2xl bg-surface border border-border-soft flex flex-col justify-between gap-4 hover:shadow-[var(--m-shadow-soft)] transition-shadow"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-ink-muted">
                  {poem.category} · {poem.date}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('poem-detail', { poemId: poem.id })}
                  className="text-left block w-full"
                >
                  <h3 className="font-headline text-2xl font-medium text-ink hover:text-accent transition-colors">
                    {poem.title}
                  </h3>
                </button>
                <p className="font-headline italic text-base text-ink-soft line-clamp-2">
                  {poem.excerpt}
                </p>
              </div>
              <div className="pt-3 border-t border-border-soft flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (currentTrack?.id === poem.id) {
                      togglePlayPause();
                    } else {
                      playTrack(poemToAudioTrack(poem, audioPrefs.rate));
                    }
                  }}
                  className="h-8 px-3 rounded-lg bg-accent-soft text-accent text-xs font-medium inline-flex items-center gap-1"
                >
                  <Icon name={playingThis ? 'pause' : 'play_arrow'} size={16} filled />
                  <span>{playingThis ? 'Duraklat' : 'Dinle'}</span>
                </button>
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  {formatDuration(poem.audioDurationSec)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader title="Profil" />

      <div className="w-full max-w-[1040px] mx-auto px-5 md:px-8 pt-6 lg:pt-10 space-y-8">
        {/* Soft Poet Profile Header */}
        <section className="rounded-2xl bg-surface border border-border-soft p-6 md:p-9 space-y-6 shadow-[var(--m-shadow-soft)]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <SafeImage
              src={MISRA_IMAGES.avatarDavut}
              alt={profileName}
              fallbackLabel={profileName}
              variant="avatar"
              className="w-24 h-24 rounded-full object-cover shrink-0 border-2 border-border-soft"
            />
            <div className="flex-1 min-w-0 space-y-2">
              {!editing ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="font-headline text-3xl md:text-[36px] font-medium text-ink leading-tight">
                        {profileName}
                      </h1>
                      <p className="text-xs text-ink-muted mt-0.5">@davutkoyuncu · İstanbul</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNameDraft(profileName);
                          setBioDraft(profileBio);
                          setEditing(true);
                        }}
                        className="h-9 px-3.5 rounded-lg bg-surface-muted hover:bg-border-soft text-xs font-medium text-ink transition-colors"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('settings')}
                        className="h-9 px-3.5 rounded-lg bg-surface border border-border-soft hover:bg-surface-muted text-xs font-medium text-ink-soft transition-colors"
                      >
                        Ayarlar
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-ink-soft leading-relaxed max-w-xl">{profileBio}</p>
                </>
              ) : (
                <form onSubmit={saveEdit} className="space-y-2.5">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
                  />
                  <textarea
                    rows={2}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none resize-none focus:border-accent"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="h-9 px-4 rounded-lg bg-accent text-accent-ink text-xs font-medium"
                    >
                      Kaydet
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="h-9 px-4 rounded-lg bg-surface-muted text-ink-soft text-xs font-medium"
                    >
                      İptal
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Clean Tabular Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-border-soft">
            <div>
              <p className="font-mono text-2xl font-medium tabular-nums text-ink">{myWorks.length}</p>
              <p className="text-xs text-ink-muted mt-0.5">Yayımlanan Eser</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium tabular-nums text-ink">{savedPoems.length}</p>
              <p className="text-xs text-ink-muted mt-0.5">Kayıtlı Şiir</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium tabular-nums text-ink">{marginNotes.length}</p>
              <p className="text-xs text-ink-muted mt-0.5">Kenar Notu</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium tabular-nums text-ink">
                {listeningMins} dk
              </p>
              <p className="text-xs text-ink-muted mt-0.5">Sesli Dinleme</p>
            </div>
          </div>
        </section>

        {/* Shelf Tabs */}
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 border-b border-border-soft pb-3 overflow-x-auto no-scrollbar">
            {[
              { id: 'works' as ProfileTab, label: `Eserlerim (${myWorks.length})` },
              { id: 'saved' as ProfileTab, label: `Kaydedilenler (${savedPoems.length})` },
              { id: 'notes' as ProfileTab, label: `Kenar Notlarım (${marginNotes.length})` },
              { id: 'reposts' as ProfileTab, label: `Paylaşımlar (${repostedPoems.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`h-9 px-4 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === t.id
                    ? 'bg-accent text-accent-ink'
                    : 'text-ink-soft hover:text-ink hover:bg-surface-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'works' && renderPoemList(myWorks, 'Henüz yayımlanmış bir eseriniz yok.')}
          {tab === 'saved' && renderPoemList(savedPoems, 'Kaydedilmiş şiir bulunmuyor.')}
          {tab === 'reposts' && renderPoemList(repostedPoems, 'Yeniden paylaştığınız eser yok.')}
          {tab === 'notes' && (
            <div className="space-y-3">
              {marginNotes.length === 0 ? (
                <div className="py-12 rounded-2xl bg-surface border border-border-soft text-center text-sm text-ink-muted">
                  Henüz bir kenar notu eklemediniz.
                </div>
              ) : (
                marginNotes.map((mn) => (
                  <div
                    key={mn.id}
                    className="p-5 rounded-2xl bg-surface border border-border-soft space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('poem-detail', { poemId: mn.poemId })}
                        className="font-headline text-lg font-medium text-accent hover:underline"
                      >
                        {mn.poemTitle}
                      </button>
                      <span className="text-xs text-ink-muted">{mn.createdAt}</span>
                    </div>
                    {mn.quote && (
                      <p className="font-headline italic text-ink-soft">“{mn.quote}”</p>
                    )}
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-sm text-ink">{mn.note}</p>
                      <button
                        type="button"
                        onClick={() => deleteMarginNote(mn.id)}
                        className="text-xs text-ink-muted hover:text-danger shrink-0"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
