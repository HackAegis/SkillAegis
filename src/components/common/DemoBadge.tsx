import { AlertCircle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { AuthenticityStatus } from '../../types/domain';

export function DemoBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'neutral' | 'info' | 'warning' | 'success' | 'danger';
}) {
  const styles: Record<string, string> = {
    neutral: 'bg-[var(--sa-surface-muted)] text-[var(--sa-text-secondary)] border-[var(--sa-border)]',
    info: 'bg-[var(--sa-accent-soft)] text-[var(--sa-accent)] border-[var(--sa-accent)]/20',
    warning: 'bg-[var(--sa-warning-soft)] text-[var(--sa-warning)] border-[var(--sa-warning)]/25',
    success: 'bg-[var(--sa-success-soft)] text-[var(--sa-success)] border-[var(--sa-success)]/25',
    danger: 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] border-[var(--sa-danger)]/25',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap ${styles[tone]}`}
    >
      <Info className="w-3 h-3 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function AuthenticityBadge({ status }: { status: AuthenticityStatus }) {
  const map = {
    consistent: {
      label: 'CONSISTENT',
      cls: 'bg-[var(--sa-success-soft)] text-[var(--sa-success)] border-[var(--sa-success)]/25',
      Icon: CheckCircle2,
    },
    ambiguous: {
      label: 'AMBIGUOUS',
      cls: 'bg-[var(--sa-warning-soft)] text-[var(--sa-warning)] border-[var(--sa-warning)]/25',
      Icon: AlertCircle,
    },
    conflicting: {
      label: 'CONFLICTING',
      cls: 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] border-[var(--sa-danger)]/25',
      Icon: ShieldAlert,
    },
  } as const;
  const cfg = map[status];
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide whitespace-nowrap ${cfg.cls}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}
