import React, { useEffect, useState } from 'react';
import { BrandHeader } from '../components/BrandHeader';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { useMisra } from '../context/MisraContext';
import { MISRA_IMAGES } from '../data/seed';

export const ContestsScreen: React.FC = () => {
  const {
    candidates,
    clubs,
    rsvpEvents,
    voteCandidate,
    submitContestPoem,
    toggleJoinClub,
    toggleRsvpEvent,
  } = useMisra();

  const [submitOpen, setSubmitOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [countdown, setCountdown] = useState(4 * 86400 + 11 * 3600 + 28 * 60 + 42);

  useEffect(() => {
    const t = window.setInterval(() => {
      setCountdown((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  const days = Math.floor(countdown / 86400);
  const hours = Math.floor((countdown % 86400) / 3600);
  const mins = Math.floor((countdown % 3600) / 60);
  const secs = countdown % 60;

  const maxVotes = Math.max(1, ...candidates.map((c) => c.votes));
  const eventJoined = rsvpEvents.includes('night-14');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContestPoem(title, excerpt);
    setTitle('');
    setExcerpt('');
    setSubmitOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col pb-28 lg:pb-24">
      <BrandHeader title="Yarışma ve Topluluk" />

      <div className="w-full max-w-[1160px] mx-auto px-5 md:px-8 lg:px-10 pt-6 lg:pt-10 space-y-10">
        {/* Hero Contest Banner */}
        <section className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-surface border border-border-soft shadow-[var(--m-shadow-soft)] items-stretch">
          <div className="lg:col-span-5 relative min-h-[220px] bg-surface-muted">
            <SafeImage
              src={MISRA_IMAGES.poemDriedRoses}
              alt="Bahar Şiir Yarışması"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
          <div className="lg:col-span-7 p-7 md:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <p className="text-xs uppercase tracking-widest text-ink-muted">
                Bahar 2025 · Açık Oylama
              </p>
              <h1 className="font-headline text-3xl md:text-[38px] font-medium text-ink leading-tight">
                Sessizliğin Sesi Şiir Yarışması
              </h1>
              <p className="text-sm text-ink-soft leading-relaxed max-w-xl">
                Beğendiğiniz esere oy vererek seçkiye destek olun veya kendi şiirinizle bu sezonun yarışmasına katılın.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border-soft">
              <div className="flex items-center gap-4 font-mono tabular-nums text-ink">
                <div>
                  <span className="text-xl font-semibold block leading-none">{days}</span>
                  <span className="text-[11px] font-body text-ink-muted">gün</span>
                </div>
                <div>
                  <span className="text-xl font-semibold block leading-none">
                    {String(hours).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-body text-ink-muted">saat</span>
                </div>
                <div>
                  <span className="text-xl font-semibold block leading-none">
                    {String(mins).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-body text-ink-muted">dakika</span>
                </div>
                <div>
                  <span className="text-xl font-semibold block leading-none">
                    {String(secs).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-body text-ink-muted">saniye</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                className="h-10 px-5 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors whitespace-nowrap"
              >
                Şiirini Gönder
              </button>
            </div>
          </div>
        </section>

        {/* Candidates & Clubs Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Candidates List */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-end justify-between border-b border-border-soft pb-3">
              <h2 className="font-headline text-2xl font-medium text-ink">Finalist Eserler</h2>
              <span className="text-xs text-ink-muted tabular-nums">{candidates.length} aday</span>
            </div>

            <div className="space-y-4">
              {candidates.map((cand) => {
                const pct = Math.round((cand.votes / maxVotes) * 100);
                return (
                  <div
                    key={cand.id}
                    className="p-5 rounded-2xl bg-surface border border-border-soft space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <SafeImage
                          src={cand.avatar}
                          alt={cand.authorName}
                          fallbackLabel={cand.authorName}
                          variant="avatar"
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="font-headline text-xl font-medium text-ink truncate">
                            {cand.title}
                          </h3>
                          <p className="text-xs text-ink-muted">{cand.authorName}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => voteCandidate(cand.id)}
                        className={`h-9 px-4 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          cand.voted
                            ? 'bg-accent text-accent-ink'
                            : 'bg-surface-muted text-ink hover:bg-accent-soft hover:text-accent'
                        }`}
                      >
                        {cand.voted ? 'Oy Verildi' : 'Oy Ver'}
                      </button>
                    </div>

                    {cand.excerpt && (
                      <p className="font-headline italic text-[17px] text-ink-soft">
                        “{cand.excerpt}”
                      </p>
                    )}

                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-mono tabular-nums text-ink-muted text-right">
                        {cand.votes} oy
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Poetry Clubs & Live Night */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl bg-surface-muted/80 border border-border-soft space-y-3">
              <p className="text-xs uppercase tracking-widest text-ink-muted">Bu Akşam · 21:00</p>
              <h2 className="font-headline text-2xl font-medium text-ink">
                Canlı Sesli Şiir Gecesi
              </h2>
              <p className="text-sm text-ink-soft leading-relaxed">
                Davut Koyuncu ve Zeynep Yılmaz ile seçilmiş şiirler üzerine sakin bir akşam dinletisi.
              </p>
              <button
                type="button"
                onClick={() => toggleRsvpEvent('night-14', 'Canlı Sesli Şiir Gecesi')}
                className={`h-10 px-4 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors ${
                  eventJoined
                    ? 'bg-accent text-accent-ink'
                    : 'bg-surface border border-border-soft text-ink hover:border-accent'
                }`}
              >
                <Icon name={eventJoined ? 'event_available' : 'notifications_active'} size={18} />
                <span>{eventJoined ? 'Katılım Kayıtlı' : 'Hatırlatıcı Ekle'}</span>
              </button>
            </div>

            <div className="space-y-3">
              <h2 className="font-headline text-2xl font-medium text-ink border-b border-border-soft pb-3">
                Şiir Toplulukları
              </h2>
              {clubs.map((club) => (
                <div
                  key={club.id}
                  className="p-4 rounded-2xl bg-surface border border-border-soft flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-headline text-lg font-medium text-ink">{club.name}</h3>
                    <p className="text-xs text-ink-soft leading-relaxed">{club.description}</p>
                    <p className="text-xs text-ink-muted pt-0.5 tabular-nums">
                      {club.members} üye{club.schedule ? ` · ${club.schedule}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleJoinClub(club.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium shrink-0 transition-colors ${
                      club.joined
                        ? 'bg-accent-soft text-accent'
                        : 'bg-surface-muted text-ink hover:bg-accent hover:text-accent-ink'
                    }`}
                  >
                    {club.joined ? 'Katıldınız' : 'Katıl'}
                  </button>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>

      {/* Submit Contest Poem Modal */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-[75] bg-ink/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSubmitOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-elevated border border-border-soft shadow-[var(--m-shadow-lift)] p-6 space-y-4 animate-misra-fade"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-2xl font-medium text-ink">Yarışmaya Eser Gönder</h2>
              <button
                type="button"
                onClick={() => setSubmitOpen(false)}
                aria-label="Kapat"
                className="w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:bg-surface-muted"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Şiir başlığı"
              className="w-full h-11 px-4 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
            />
            <textarea
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Öne çıkan bir dize veya kısa alıntı..."
              className="w-full px-4 py-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none resize-none focus:border-accent"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors"
            >
              Aday Olarak Gönder
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
