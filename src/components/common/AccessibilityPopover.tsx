import { useEffect, useRef, useState } from 'react';
import { Accessibility, RotateCcw } from 'lucide-react';
import { usePreferences, type TextSizeMode } from '../../context/PreferencesContext';

export function AccessibilityPopover() {
  const { a11y, updateA11y, resetA11y, t } = usePreferences();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const hasCustom =
    a11y.textSize !== 'normal' || a11y.highContrast || a11y.reducedMotion || a11y.simplifiedMode;

  const sizeOptions: Array<{ id: TextSizeMode; label: string }> = [
    { id: 'normal', label: t.textNormal },
    { id: 'lg', label: t.textLarge },
    { id: 'xl', label: t.textExtraLarge },
  ];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t.accessibility}
        className={`sa-nav-btn inline-flex items-center gap-1.5 px-2.5 h-8 rounded-xl border text-xs font-semibold cursor-pointer ${
          hasCustom
            ? 'border-[var(--sa-accent)] bg-[var(--sa-accent-soft)] text-[var(--sa-accent)]'
            : 'border-[var(--sa-border-strong)]/70 bg-[var(--sa-surface)]/90 text-[var(--sa-text)]'
        }`}
      >
        <Accessibility className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{t.accessibility}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t.accessibility}
          className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] z-50 sa-card rounded-2xl border border-[var(--sa-border-strong)] shadow-xl p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--sa-text)]">{t.accessibility}</span>
            {hasCustom && (
              <button
                type="button"
                onClick={resetA11y}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sa-accent)] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t.reset}
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-[var(--sa-text-secondary)]">
              {t.textSize}
            </span>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.textSize}>
              {sizeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateA11y({ textSize: opt.id })}
                  aria-pressed={a11y.textSize === opt.id}
                  className={`py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    a11y.textSize === opt.id
                      ? 'bg-[var(--sa-accent)] border-[var(--sa-accent)] text-white'
                      : 'border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] text-[var(--sa-text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center justify-between gap-2 text-xs text-[var(--sa-text)] cursor-pointer">
              <span>{t.highContrast}</span>
              <input
                type="checkbox"
                checked={a11y.highContrast}
                onChange={(e) => updateA11y({ highContrast: e.target.checked })}
                className="w-4 h-4 accent-[var(--sa-accent)]"
              />
            </label>
            <label className="flex items-center justify-between gap-2 text-xs text-[var(--sa-text)] cursor-pointer">
              <span>{t.reducedMotion}</span>
              <input
                type="checkbox"
                checked={a11y.reducedMotion}
                onChange={(e) => updateA11y({ reducedMotion: e.target.checked })}
                className="w-4 h-4 accent-[var(--sa-accent)]"
              />
            </label>
            <label className="flex items-center justify-between gap-2 text-xs text-[var(--sa-text)] cursor-pointer">
              <span>{t.simplifiedView}</span>
              <input
                type="checkbox"
                checked={a11y.simplifiedMode}
                onChange={(e) => updateA11y({ simplifiedMode: e.target.checked })}
                className="w-4 h-4 accent-[var(--sa-accent)]"
              />
            </label>
          </div>

          <p className="text-[11px] text-[var(--sa-text-muted)] leading-snug border-t border-[var(--sa-border)] pt-2.5">
            {t.accessibilityHint}
          </p>
        </div>
      )}
    </div>
  );
}
