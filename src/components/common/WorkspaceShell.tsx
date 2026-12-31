import type { CSSProperties, ReactNode } from 'react';
import {
  AnimatedShieldMark,
  type ShieldExpression,
  type ShieldVariant,
} from '../visuals/AnimatedShieldMark';
import { SkillAegisIcon } from './BrandMark';

export type WorkspaceRoleKey = 'candidate' | 'employer' | 'reviewer' | 'admin';

export interface WorkspaceTheme {
  accent: string;
  accentText: string;
  softBg: string;
  glow: string;
  borderTint: string;
  ribbonBg: string;
  ribbonText: string;
  shieldVariant: ShieldVariant;
  shieldExpression: ShieldExpression;
  orbTopLeft: string;
  orbBottomRight: string;
  activeNavBg: string;
}

export const WORKSPACE_THEMES: Record<WorkspaceRoleKey, WorkspaceTheme> = {
  candidate: {
    accent: '#10B981',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    softBg: 'rgba(16, 185, 129, 0.14)',
    glow: 'rgba(16, 185, 129, 0.24)',
    borderTint: 'rgba(16, 185, 129, 0.34)',
    ribbonBg: 'linear-gradient(135deg, #22C55E 0%, #059669 100%)',
    ribbonText: '#ECFDF5',
    shieldVariant: 'lime',
    shieldExpression: 'smile',
    orbTopLeft: 'rgba(16, 185, 129, 0.13)',
    orbBottomRight: 'rgba(132, 204, 22, 0.1)',
    activeNavBg: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  employer: {
    accent: '#A05CFF',
    accentText: 'text-purple-700 dark:text-purple-300',
    softBg: 'rgba(160, 92, 255, 0.14)',
    glow: 'rgba(160, 92, 255, 0.26)',
    borderTint: 'rgba(160, 92, 255, 0.36)',
    ribbonBg: 'linear-gradient(135deg, #C084FC 0%, #7E22CE 100%)',
    ribbonText: '#FAF5FF',
    shieldVariant: 'purple',
    shieldExpression: 'focus',
    orbTopLeft: 'rgba(160, 92, 255, 0.14)',
    orbBottomRight: 'rgba(79, 124, 255, 0.1)',
    activeNavBg: 'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/30',
  },
  reviewer: {
    accent: '#FB3B66',
    accentText: 'text-rose-700 dark:text-rose-300',
    softBg: 'rgba(251, 59, 102, 0.14)',
    glow: 'rgba(251, 59, 102, 0.24)',
    borderTint: 'rgba(251, 59, 102, 0.34)',
    ribbonBg: 'linear-gradient(135deg, #FB7185 0%, #BE123C 100%)',
    ribbonText: '#FFF1F2',
    shieldVariant: 'coral',
    shieldExpression: 'wink',
    orbTopLeft: 'rgba(251, 59, 102, 0.12)',
    orbBottomRight: 'rgba(249, 115, 22, 0.08)',
    activeNavBg: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
  admin: {
    accent: '#3B82F6',
    accentText: 'text-blue-700 dark:text-blue-300',
    softBg: 'rgba(59, 130, 246, 0.14)',
    glow: 'rgba(59, 130, 246, 0.24)',
    borderTint: 'rgba(59, 130, 246, 0.34)',
    ribbonBg: 'linear-gradient(135deg, #60A5FA 0%, #1D4ED8 100%)',
    ribbonText: '#EFF6FF',
    shieldVariant: 'blue',
    shieldExpression: 'focus',
    orbTopLeft: 'rgba(59, 130, 246, 0.13)',
    orbBottomRight: 'rgba(160, 92, 255, 0.09)',
    activeNavBg: 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
};

/**
 * Subtle matte ambient backdrop matching the home page design language,
 * tinted by workspace role and razor-clean in both light and dark modes.
 */
export function WorkspaceAmbientBg({ role }: { role: WorkspaceRoleKey }) {
  const t = WORKSPACE_THEMES[role];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="absolute -top-24 -left-24 w-[540px] h-[540px] rounded-full opacity-90 dark:opacity-55 blur-[100px]"
        style={{ background: t.orbTopLeft }}
      />
      <div
        className="absolute bottom-0 right-0 w-[480px] h-[480px] rounded-full opacity-80 dark:opacity-45 blur-[110px]"
        style={{ background: t.orbBottomRight }}
      />
      <div
        className="absolute inset-0 opacity-75 dark:opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(51, 65, 85, 0.22) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
}

/**
 * Signature workspace hero banner mirroring the home page's patterned cards,
 * concentric arc motif, diagonal ribbon, and multi-color shield mascot.
 */
export function WorkspaceHeroBanner({
  role,
  eyebrow,
  title,
  subtitle,
  ribbonLabel,
  badges,
  actions,
}: {
  role: WorkspaceRoleKey;
  eyebrow?: string;
  title: string;
  subtitle: string;
  ribbonLabel?: string;
  badges?: ReactNode;
  actions?: ReactNode;
}) {
  const t = WORKSPACE_THEMES[role];

  return (
    <div
      style={{ '--sa-card-glow': t.glow } as CSSProperties}
      className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-3xl p-6 md:p-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] opacity-90"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${t.accent} 35%, ${t.accent} 65%, transparent 100%)`,
        }}
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 420 200"
        className="pointer-events-none absolute -right-8 -bottom-10 w-[300px] h-[160px] opacity-20 dark:opacity-25"
        fill="none"
      >
        <circle cx="320" cy="175" r="65" stroke={t.accent} strokeWidth="1.2" strokeDasharray="5 7" />
        <circle cx="320" cy="175" r="115" stroke={t.accent} strokeWidth="1" opacity="0.8" />
        <circle cx="320" cy="175" r="165" stroke={t.accent} strokeWidth="0.9" strokeDasharray="3 9" opacity="0.65" />
        <circle cx="255" cy="175" r="3.5" fill={t.accent} />
        <circle cx="320" cy="60" r="3.5" fill={t.accent} />
      </svg>

      {ribbonLabel && (
        <div aria-hidden="true" className="sa-ribbon-wrap">
          <span
            className="sa-ribbon"
            style={{ background: t.ribbonBg, color: t.ribbonText }}
          >
            {ribbonLabel}
          </span>
        </div>
      )}

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 pr-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 min-w-0">
          <div className="shrink-0">
            <AnimatedShieldMark
              size={54}
              variant={t.shieldVariant}
              expression={t.shieldExpression}
            />
          </div>
          <div className="min-w-0">
            {eyebrow && (
              <div
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${t.accentText}`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: t.accent }}
                />
                <span>{eyebrow}</span>
              </div>
            )}
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--sa-text)]">
              {title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--sa-text-secondary)] max-w-2xl leading-relaxed">
              {subtitle}
            </p>
            {badges && <div className="mt-3 flex flex-wrap items-center gap-2">{badges}</div>}
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
        )}
      </div>
    </div>
  );
}

/**
 * Patterned KPI metric card with colored top hairline and oversized decorative index watermark.
 */
export function WorkspaceMetricCard({
  index,
  label,
  value,
  subtext,
  accentColor,
  glowColor,
  children,
}: {
  index: number;
  label: string;
  value: string | number;
  subtext?: string;
  accentColor: string;
  glowColor?: string;
  children?: ReactNode;
}) {
  return (
    <div
      style={{ '--sa-card-glow': glowColor ?? `${accentColor}38` } as CSSProperties}
      className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-5 flex flex-col justify-between"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] opacity-85"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${accentColor} 35%, ${accentColor} 65%, transparent 100%)`,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-2 right-3 font-display text-5xl font-black leading-none opacity-[0.07] dark:opacity-[0.09]"
        style={{ color: accentColor }}
      >
        0{index + 1}
      </span>

      <div className="relative z-10">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--sa-text-muted)]">
          {label}
        </div>
        <div
          className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight"
          style={{ color: accentColor }}
        >
          {value}
        </div>
        {subtext && (
          <div className="mt-1 text-[11px] text-[var(--sa-text-secondary)]">
            {subtext}
          </div>
        )}
      </div>

      {children && <div className="relative z-10 mt-3">{children}</div>}
    </div>
  );
}

/**
 * Compact crafted header inside each workspace sidebar matching the home page mascot language.
 */
export function WorkspaceSidebarHeader({
  role,
  title,
  subtitle,
}: {
  role: WorkspaceRoleKey;
  title: string;
  subtitle: string;
}) {
  const t = WORKSPACE_THEMES[role];
  return (
    <div
      style={{ '--sa-card-glow': t.glow } as CSSProperties}
      className="relative overflow-hidden rounded-xl p-3 mb-2 border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)]/90 dark:bg-white/[0.03]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${t.accent}, transparent)`,
        }}
      />
      <div className="flex items-center gap-2.5">
        <SkillAegisIcon size={36} rounded="xl" />
        <div className="min-w-0">
          <div className={`text-[11px] font-bold uppercase tracking-wider truncate ${t.accentText}`}>
            {title}
          </div>
          <div className="text-[11px] font-mono-tabular text-[var(--sa-text-muted)] truncate">
            {subtitle}
          </div>
        </div>
      </div>
    </div>
  );
}
