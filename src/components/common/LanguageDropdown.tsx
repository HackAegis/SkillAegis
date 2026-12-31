import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import type { SupportedLanguage } from '../../types/domain';

const LANGUAGE_OPTIONS: Array<{ id: SupportedLanguage; short: string; label: string; native: string }> = [
  { id: 'en', short: 'EN', label: 'English', native: 'English' },
  { id: 'hi', short: 'हिन्दी', label: 'Hindi', native: 'हिन्दी' },
  { id: 'mr', short: 'मराठी', label: 'Marathi', native: 'मराठी' },
];

/**
 * Custom theme-aware language selector replacing native OS <select> so
 * light (warm cream-ivory) and dark (matte obsidian) dropdown menus always
 * render with crisp contrast and tactile hover styling.
 */
export function LanguageDropdown({
  value,
  label,
  onChange,
}: {
  value: SupportedLanguage;
  label: string;
  onChange: (lang: SupportedLanguage) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const active = LANGUAGE_OPTIONS.find((opt) => opt.id === value) ?? LANGUAGE_OPTIONS[0];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        className="sa-nav-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--sa-border-strong)]/70 bg-[var(--sa-surface)]/90 text-xs font-semibold text-[var(--sa-text)] cursor-pointer whitespace-nowrap"
      >
        <Globe className="w-3.5 h-3.5 text-[var(--sa-text-muted)] shrink-0" />
        <span>{active.short}</span>
        <ChevronDown
          className={`w-3 h-3 text-[var(--sa-text-muted)] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute right-0 mt-2 w-44 z-50 rounded-2xl border border-[var(--sa-border-strong)] bg-[#F5F3EB] dark:bg-[#111116] p-1.5 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.28)] dark:shadow-[0_22px_50px_-10px_rgba(0,0,0,0.92)] backdrop-blur-xl"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const selected = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                  selected
                    ? 'bg-indigo-100 text-indigo-900 font-bold dark:bg-purple-500/22 dark:text-purple-200'
                    : 'text-slate-800 dark:text-zinc-200 font-medium hover:bg-indigo-50/90 hover:text-indigo-800 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                <span className="flex flex-col">
                  <span className="leading-tight">{opt.native}</span>
                  <span className="text-[10px] text-[var(--sa-text-muted)] font-normal">
                    {opt.label}
                  </span>
                </span>
                {selected && (
                  <Check className="w-3.5 h-3.5 text-indigo-700 dark:text-purple-300 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
