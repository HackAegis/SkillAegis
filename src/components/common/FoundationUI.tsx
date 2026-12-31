import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Inbox, Lock, Moon, Sun } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { IntegrationStatus, ThemeMode } from '../../types/domain';

export function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: ThemeMode;
  onToggle: () => void;
}) {
  const { t } = usePreferences();
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="sa-nav-btn inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border border-[var(--sa-border-strong)]/70 bg-[var(--sa-surface)]/90 text-[var(--sa-text)] cursor-pointer"
    >
      {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
    </button>
  );
}

export function StatusText({ status }: { status: IntegrationStatus }) {
  const map: Record<IntegrationStatus, { label: string; colorClass: string; Icon: React.ElementType }> = {
    configured: {
      label: 'Configured',
      colorClass: 'text-[var(--sa-success)]',
      Icon: CheckCircle2,
    },
    pending_credentials: {
      label: 'Pending credentials',
      colorClass: 'text-[var(--sa-warning)]',
      Icon: Clock,
    },
    blocked: {
      label: 'Blocked — missing keys',
      colorClass: 'text-[var(--sa-danger)]',
      Icon: Lock,
    },
    optional_not_configured: {
      label: 'Optional — not wired',
      colorClass: 'text-[var(--sa-text-muted)]',
      Icon: Clock,
    },
  };
  const cfg = map[status];
  const Icon = cfg.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${cfg.colorClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="w-full">
      {label ? (
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[var(--sa-text-secondary)]">{label}</span>
          <span className="font-mono-tabular font-semibold text-[var(--sa-text)]">{clamped}%</span>
        </div>
      ) : null}
      <div
        className="w-full h-2 rounded-full bg-[var(--sa-surface-muted)] overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-[var(--sa-accent)] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="sa-card rounded-2xl p-8 md:p-10 text-center flex flex-col items-center justify-center">
      <div className="w-11 h-11 rounded-xl bg-[var(--sa-accent-soft)] text-[var(--sa-accent)] flex items-center justify-center mb-4">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="font-display text-base font-semibold text-[var(--sa-text)]">{title}</h3>
      <p className="mt-1.5 text-sm text-[var(--sa-text-secondary)] max-w-md leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-[var(--sa-accent-ink)] transition-colors cursor-pointer whitespace-nowrap"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="sa-card rounded-2xl p-6 space-y-4" aria-busy="true" aria-label="Loading content">
      <div className="h-4 w-40 rounded bg-[var(--sa-surface-muted)] animate-pulse" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 w-full rounded-lg bg-[var(--sa-surface-muted)] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export function BoundaryNotice({
  title,
  message,
  phaseLabel,
  onInspectBoundaries,
}: {
  title: string;
  message: string;
  phaseLabel: string;
  onInspectBoundaries?: () => void;
}) {
  return (
    <div className="sa-card-subtle rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-[var(--sa-warning)] mt-0.5 shrink-0" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display text-sm font-semibold text-[var(--sa-text)]">{title}</h4>
            <span className="text-xs text-[var(--sa-text-muted)]">· {phaseLabel}</span>
          </div>
          <p className="mt-1 text-xs text-[var(--sa-text-secondary)] leading-relaxed max-w-2xl">
            {message}
          </p>
        </div>
      </div>
      {onInspectBoundaries ? (
        <button
          type="button"
          onClick={onInspectBoundaries}
          className="px-3 py-2 rounded-lg text-xs font-medium border border-[var(--sa-border-strong)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
        >
          View boundaries
        </button>
      ) : null}
    </div>
  );
}
