import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { useMisra } from '../context/MisraContext';

export const AdminScreen: React.FC = () => {
  const {
    poems,
    articles,
    candidates,
    adminQueue,
    auditLogs,
    dailyPoemTitle,
    weeklyAuthorName,
    navigate,
    handleAdminQueueAction,
    updateCuration,
    createContest,
  } = useMisra();

  const [curationOpen, setCurationOpen] = useState(false);
  const [contestOpen, setContestOpen] = useState(false);
  const [poemDraft, setPoemDraft] = useState(dailyPoemTitle);
  const [authorDraft, setAuthorDraft] = useState(weeklyAuthorName);
  const [contestName, setContestName] = useState('');

  return (
    <div className="min-h-screen bg-canvas text-ink pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 px-5 md:px-10 bg-surface/90 backdrop-blur-md border-b border-border-soft flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="h-9 px-3 rounded-lg bg-surface-muted hover:bg-border-soft text-xs font-medium text-ink inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Icon name="arrow_back" size={17} />
            <span>MİSRA’ya Dön</span>
          </button>
          <span className="font-headline text-xl font-medium text-ink whitespace-nowrap">
            Editör Masası
          </span>
        </div>

        <button
          type="button"
          onClick={() => setContestOpen(true)}
          className="h-9 px-4 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-xs font-medium whitespace-nowrap transition-colors"
        >
          Yeni Yarışma Aç
        </button>
      </header>

      <div className="w-full max-w-[1200px] mx-auto px-5 md:px-10 pt-8 space-y-8">
        {/* Clean KPI Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Toplam Şiir', value: poems.length },
            { label: 'Dergi Makalesi', value: articles.length },
            { label: 'Yarışma Adayı', value: candidates.length },
            { label: 'Bekleyen İşlem', value: adminQueue.filter((q) => q.status === 'İnceleniyor').length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-5 rounded-2xl bg-surface border border-border-soft space-y-1"
            >
              <p className="text-xs text-ink-muted">{stat.label}</p>
              <p className="font-mono text-3xl font-medium tabular-nums text-ink">{stat.value}</p>
            </div>
          ))}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Moderation Queue */}
          <section className="lg:col-span-8 rounded-2xl bg-surface border border-border-soft overflow-hidden">
            <div className="px-6 py-4 border-b border-border-soft flex items-center justify-between">
              <h2 className="font-headline text-2xl font-medium text-ink">Yayın ve İnceleme Akışı</h2>
              <span className="text-xs text-ink-muted tabular-nums">{adminQueue.length} kayıt</span>
            </div>
            <div className="divide-y divide-border-soft">
              {adminQueue.map((item) => (
                <div
                  key={item.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-headline text-lg font-medium text-ink truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {item.type} · {item.author} · {item.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdminQueueAction(item.id)}
                    className="h-9 px-4 rounded-lg bg-surface-muted hover:bg-accent hover:text-accent-ink text-xs font-medium text-ink transition-colors self-start sm:self-auto shrink-0"
                  >
                    {item.actionLabel}
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Daily Curation & Log */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl bg-surface border border-border-soft space-y-4">
              <h2 className="font-headline text-xl font-medium text-ink">Günün Vitrini</h2>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-xs text-ink-muted">Günün Şiiri</p>
                  <p className="font-headline text-lg text-ink">{dailyPoemTitle}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">Haftanın Şairi</p>
                  <p className="font-medium text-ink">{weeklyAuthorName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPoemDraft(dailyPoemTitle);
                  setAuthorDraft(weeklyAuthorName);
                  setCurationOpen(true);
                }}
                className="w-full h-9 rounded-lg bg-accent-soft text-accent text-xs font-medium hover:bg-accent hover:text-accent-ink transition-colors"
              >
                Vitrini Güncelle
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-border-soft space-y-3">
              <h2 className="font-headline text-xl font-medium text-ink">Son Kayıtlar</h2>
              <div className="divide-y divide-border-soft">
                {auditLogs.map((log) => (
                  <div key={log.id} className="py-2.5 text-xs space-y-0.5">
                    <p className="font-mono text-ink-muted tabular-nums">{log.time}</p>
                    <p className="text-ink-soft leading-relaxed">{log.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Curation Modal */}
      {curationOpen && (
        <div
          className="fixed inset-0 z-[75] bg-ink/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCurationOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCuration(poemDraft, authorDraft);
              setCurationOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-elevated border border-border-soft p-6 space-y-4 shadow-[var(--m-shadow-lift)]"
          >
            <h2 className="font-headline text-2xl font-medium text-ink">Vitrini Güncelle</h2>
            <input
              type="text"
              value={poemDraft}
              onChange={(e) => setPoemDraft(e.target.value)}
              placeholder="Günün şiiri başlığı"
              className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
            />
            <input
              type="text"
              value={authorDraft}
              onChange={(e) => setAuthorDraft(e.target.value)}
              placeholder="Haftanın şairi"
              className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCurationOpen(false)}
                className="flex-1 h-10 rounded-xl bg-surface-muted text-sm text-ink"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-accent text-accent-ink text-sm font-medium"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Contest Modal */}
      {contestOpen && (
        <div
          className="fixed inset-0 z-[75] bg-ink/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setContestOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createContest(contestName);
              setContestName('');
              setContestOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-elevated border border-border-soft p-6 space-y-4 shadow-[var(--m-shadow-lift)]"
          >
            <h2 className="font-headline text-2xl font-medium text-ink">Yeni Yarışma Oluştur</h2>
            <input
              type="text"
              required
              value={contestName}
              onChange={(e) => setContestName(e.target.value)}
              placeholder="Örn. Sonbahar Sesli Şiir Yarışması"
              className="w-full h-10 px-3 rounded-xl bg-surface-muted border border-border-soft text-sm text-ink outline-none focus:border-accent"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setContestOpen(false)}
                className="flex-1 h-10 rounded-xl bg-surface-muted text-sm text-ink"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-accent text-accent-ink text-sm font-medium"
              >
                Oluştur
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
