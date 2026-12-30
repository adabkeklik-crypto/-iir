import React, { useState } from 'react';
import { useMisra } from '../context/MisraContext';
import { Icon } from './Icon';

interface QuoteCardModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  author: string;
  quote: string;
}

const CARD_PALETTES = [
  { id: 'linen', label: 'Keten', bg: '#F6F2EB', ink: '#26231F', muted: '#7A7267', border: '#E4DDD1' },
  { id: 'sage', label: 'Adaçayı', bg: '#EBF0EA', ink: '#202922', muted: '#5D6E60', border: '#D4DFD3' },
  { id: 'rose', label: 'Gül Kurusu', bg: '#F5ECEA', ink: '#2E2323', muted: '#7E6969', border: '#E5D5D2' },
  { id: 'velvet', label: 'Gece', bg: '#1E222A', ink: '#EDE8DF', muted: '#9DA5B4', border: '#323845' },
];

export const QuoteCardModal: React.FC<QuoteCardModalProps> = ({
  open,
  onClose,
  title,
  author,
  quote,
}) => {
  const { showToast } = useMisra();
  const [paletteId, setPaletteId] = useState('linen');
  const [text, setText] = useState(quote);

  React.useEffect(() => {
    if (open) setText(quote);
  }, [open, quote]);

  if (!open) return null;

  const palette = CARD_PALETTES.find((p) => p.id === paletteId) || CARD_PALETTES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`“${text}”\n— ${author}, ${title}`);
      showToast('Dize panoya kopyalandı');
    } catch {
      showToast('Kopyalama desteklenmiyor');
    }
  };

  const handleDownloadPng = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle inner hairline frame
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, canvas.width - 144, canvas.height - 144);

      // Wordmark
      ctx.fillStyle = palette.muted;
      ctx.font = '500 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MİSRA', canvas.width / 2, 165);

      // Quote wrapped nicely
      ctx.fillStyle = palette.ink;
      ctx.font = 'italic 48px Georgia, serif';
      const words = `“${text}”`.split(/\s+/);
      const lines: string[] = [];
      let current = '';
      words.forEach((word) => {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > 780 && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      });
      if (current) lines.push(current);

      const startY = canvas.height / 2 - ((lines.length - 1) * 72) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, canvas.width / 2, startY + idx * 72);
      });

      // Author & title
      ctx.fillStyle = palette.ink;
      ctx.font = '600 30px sans-serif';
      ctx.fillText(author, canvas.width / 2, 860);
      ctx.fillStyle = palette.muted;
      ctx.font = '400 24px sans-serif';
      ctx.fillText(title, canvas.width / 2, 902);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `misra-dize-${Date.now()}.png`;
      a.click();
      showToast('Dize kartı PNG olarak indirildi');
    } catch {
      showToast('Kart indirilemedi');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] bg-ink/35 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Alıntı Kartı Oluştur"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-surface-elevated border border-border-soft shadow-[var(--m-shadow-lift)] p-6 space-y-5 animate-misra-fade"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-2xl font-semibold text-ink">Dize Kartı</h2>
            <p className="text-xs text-ink-muted mt-0.5">Beğendiğiniz mısrayı yumuşak bir kart olarak saklayın.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Live Soft Card Preview */}
        <div
          className="rounded-xl p-8 md:p-10 text-center flex flex-col justify-between min-h-[260px] transition-colors duration-200 border"
          style={{
            backgroundColor: palette.bg,
            borderColor: palette.border,
            color: palette.ink,
          }}
        >
          <p className="text-xs tracking-[0.22em] uppercase" style={{ color: palette.muted }}>
            MİSRA
          </p>
          <p className="font-headline italic text-2xl leading-relaxed my-6 text-balance">
            “{text}”
          </p>
          <div>
            <p className="text-sm font-medium">{author}</p>
            <p className="text-xs mt-0.5" style={{ color: palette.muted }}>
              {title}
            </p>
          </div>
        </div>

        {/* Editable line */}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          aria-label="Kartta görünecek dize"
          className="w-full rounded-xl bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none resize-none border border-border-soft focus:border-accent"
        />

        {/* Palette choices */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-ink-muted">Kâğıt tonu</span>
          <div className="flex items-center gap-2">
            {CARD_PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPaletteId(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors border ${
                  paletteId === p.id
                    ? 'border-accent bg-accent-soft text-accent font-medium'
                    : 'border-border-soft text-ink-soft hover:bg-surface-muted'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 h-10 rounded-xl bg-surface-muted hover:bg-border-soft text-ink text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Icon name="content_copy" size={17} />
            <span>Kopyala</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex-1 h-10 rounded-xl bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Icon name="download" size={18} />
            <span>PNG İndir</span>
          </button>
        </div>
      </div>
    </div>
  );
};
