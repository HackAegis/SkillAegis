import React, { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Briefcase, Check, Eye, Shield, UserRound, X } from 'lucide-react';
import { DEMO_ACCOUNTS_PREVIEW } from '../../data/demoSeed';
import { PUBLIC_LOCALE } from '../../data/publicLocale';
import { useDemo } from '../../context/DemoContext';
import { usePreferences } from '../../context/PreferencesContext';
import type { UserRole } from '../../types/domain';
import { DemoBadge } from '../common/DemoBadge';
import { SkillAegisIcon } from '../common/BrandMark';
import { KeycapButton } from '../ui/KeycapButton';
import {
  AnimatedShieldMark,
  type ShieldExpression,
  type ShieldVariant,
} from '../visuals/AnimatedShieldMark';

const ROLE_CARDS: Array<{
  role: UserRole;
  accent: string;
  glow: string;
  softBg: string;
  variant: ShieldVariant;
  expression: ShieldExpression;
  Icon: React.ElementType;
}> = [
  {
    role: 'candidate',
    accent: '#10B981',
    glow: 'rgba(16, 185, 129, 0.24)',
    softBg: 'rgba(16, 185, 129, 0.14)',
    variant: 'lime',
    expression: 'smile',
    Icon: UserRound,
  },
  {
    role: 'employer',
    accent: '#A05CFF',
    glow: 'rgba(160, 92, 255, 0.24)',
    softBg: 'rgba(160, 92, 255, 0.14)',
    variant: 'purple',
    expression: 'focus',
    Icon: Briefcase,
  },
  {
    role: 'reviewer',
    accent: '#FB3B66',
    glow: 'rgba(251, 59, 102, 0.24)',
    softBg: 'rgba(251, 59, 102, 0.14)',
    variant: 'coral',
    expression: 'wink',
    Icon: Eye,
  },
  {
    role: 'admin',
    accent: '#3B82F6',
    glow: 'rgba(59, 130, 246, 0.24)',
    softBg: 'rgba(59, 130, 246, 0.14)',
    variant: 'blue',
    expression: 'focus',
    Icon: Shield,
  },
];

export function AuthModal({
  initialMode = 'login',
  onClose,
  onAuthenticated,
}: {
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onAuthenticated: (role: UserRole) => void;
}) {
  const { login, register, loginAsDemoRole, signInWithGoogle, googleSigningIn } = useDemo();
  const { language } = usePreferences();
  const a = PUBLIC_LOCALE[language].auth;
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('candidate');
  const [error, setError] = useState<string | null>(null);

  const selectedRoleText = a.roleCards[role];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();
    if (!trimmedEmail) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'login') {
      const res = login(trimmedEmail, password);
      if (!res.ok || !res.user) {
        setError(res.error ?? 'Could not sign in.');
        return;
      }
      onAuthenticated(res.user.role);
    } else {
      if (!trimmedName) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      const res = register({ fullName: trimmedName, email: trimmedEmail, password, role });
      if (!res.ok || !res.user) {
        setError(res.error ?? 'Could not register.');
        return;
      }
      onAuthenticated(res.user.role);
    }
  };

  const handleQuickDemo = (demoRole: UserRole) => {
    const res = loginAsDemoRole(demoRole);
    if (res.ok && res.user) onAuthenticated(res.user.role);
    else setError(res.error ?? 'Could not switch to demo account.');
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    const res = await signInWithGoogle(mode === 'register' ? role : undefined);
    if (res.ok && res.user) onAuthenticated(res.user.role);
    else if (res.error) setError(res.error);
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/72 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sa-auth-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="sa-glass-modal relative rounded-3xl w-full max-w-4xl overflow-hidden my-6"
      >
        {/* Top multi-color signature hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none block h-[3px] w-full"
          style={{
            background:
              'linear-gradient(90deg, #10B981 0%, #3B82F6 33%, #A05CFF 66%, #FB3B66 100%)',
          }}
        />

        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--sa-border)] flex items-center justify-between gap-4 bg-[var(--sa-surface-subtle)]/70 dark:bg-white/[0.02]">
          <div className="flex items-center gap-3 min-w-0">
            <SkillAegisIcon size={44} rounded="xl" glow />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="sa-auth-modal-title"
                  className="font-display text-lg font-extrabold text-[var(--sa-text)] truncate"
                >
                  {mode === 'login' ? a.titleLogin : a.titleRegister}
                </h2>
                <DemoBadge label={a.badge} tone="info" />
              </div>
              <p className="text-xs text-[var(--sa-text-secondary)] truncate">
                {a.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="p-2 rounded-xl border border-transparent hover:border-[var(--sa-border)] text-[var(--sa-text-muted)] hover:text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Split-Panel Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Auth Form + Visual Role Selector */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 p-6 space-y-4 border-b lg:border-b-0 lg:border-r border-[var(--sa-border)]"
          >
            <button
              type="button"
              disabled={googleSigningIn}
              onClick={() => void handleGoogleSignIn()}
              className="w-full py-2.5 px-4 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] hover:bg-[var(--sa-surface-muted)] text-sm font-semibold text-[var(--sa-text)] transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
                <path fill="#FBBC05" d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
              </svg>
              <span>{googleSigningIn ? a.googleLoading : a.googleBtn}</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--sa-text-muted)]">
              <div className="h-px flex-1 bg-[var(--sa-border)]" />
              <span>{a.orDivider}</span>
              <div className="h-px flex-1 bg-[var(--sa-border)]" />
            </div>

            {/* Segmented Mode Switch */}
            <div className="flex p-1 rounded-xl bg-[var(--sa-surface-muted)] border border-[var(--sa-border)]">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  mode === 'login'
                    ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm'
                    : 'text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)]'
                }`}
              >
                {a.tabLogin}
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  mode === 'register'
                    ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm'
                    : 'text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)]'
                }`}
              >
                {a.tabRegister}
              </button>
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--sa-text-secondary)]">
                  {a.selectRole}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {ROLE_CARDS.map((card) => {
                    const active = role === card.role;
                    const Icon = card.Icon;
                    return (
                      <button
                        key={card.role}
                        type="button"
                        onClick={() => setRole(card.role)}
                        style={
                          active
                            ? ({
                                borderColor: card.accent,
                                backgroundColor: card.softBg,
                              } as CSSProperties)
                            : undefined
                        }
                        className={`relative text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                          active
                            ? 'shadow-sm'
                            : 'border-[var(--sa-border)] bg-[var(--sa-surface)] hover:border-[var(--sa-border-strong)]'
                        }`}
                      >
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: card.softBg, color: card.accent }}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[var(--sa-text)] truncate">
                            {a.roleCards[card.role].title}
                          </div>
                          <div className="text-[10px] text-[var(--sa-text-muted)] truncate">
                            {a.roleCards[card.role].badge}
                          </div>
                        </div>
                        {active && (
                          <span
                            className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: card.accent }}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === 'register' && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--sa-text-secondary)]">
                  {a.fullName}
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Sneha Patil"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-sm text-[var(--sa-text)] placeholder:text-[var(--sa-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--sa-accent)]"
                />
              </label>
            )}

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--sa-text-secondary)]">
                {a.email}
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate.demo@skillaegis.local"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-sm text-[var(--sa-text)] placeholder:text-[var(--sa-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--sa-accent)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--sa-text-secondary)]">
                {a.password} {mode === 'register' ? a.passwordHint : ''}
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={mode === 'register' ? 6 : 1}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-sm text-[var(--sa-text)] placeholder:text-[var(--sa-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--sa-accent)]"
              />
            </label>

            {error && (
              <p className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] border border-[var(--sa-danger)]/20">
                {error}
              </p>
            )}

            <div className="pt-1 flex justify-center">
              <KeycapButton
                type="submit"
                variant="primary"
                size="md"
                className="w-full"
              >
                <span>{mode === 'login' ? a.submitLogin : a.submitRegister(selectedRoleText.title)}</span>
                <ArrowRight className="w-4 h-4" />
              </KeycapButton>
            </div>

            <p className="text-[11px] text-[var(--sa-text-muted)] leading-relaxed text-center">
              {a.sessionNote}
            </p>
          </form>

          {/* Right Panel: Crafted One-Click Demo Accounts */}
          <div className="lg:col-span-6 p-6 bg-[var(--sa-surface-subtle)]/55 dark:bg-white/[0.015] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-extrabold text-[var(--sa-text)]">
                  {a.demoHeading}
                </h3>
                <p className="mt-1 text-xs text-[var(--sa-text-secondary)] leading-relaxed">
                  {a.demoSubtitle}
                </p>
              </div>
              <span className="shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-mono-tabular font-bold border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text-secondary)]">
                demo1234
              </span>
            </div>

            <div className="space-y-3">
              {ROLE_CARDS.map((card, idx) => {
                const info = DEMO_ACCOUNTS_PREVIEW.find((d) => d.role === card.role);
                return (
                  <motion.button
                    key={card.role}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleQuickDemo(card.role)}
                    style={{ '--sa-card-glow': card.glow } as CSSProperties}
                    className="sa-card-pattern sa-mirror-sheen group relative overflow-hidden w-full text-left p-4 rounded-2xl cursor-pointer flex items-center gap-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 h-[2px] opacity-90"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${card.accent} 40%, transparent 100%)`,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -top-2 right-12 font-display text-4xl font-black leading-none opacity-[0.06] dark:opacity-[0.08]"
                      style={{ color: card.accent }}
                    >
                      0{idx + 1}
                    </span>

                    <div className="shrink-0">
                      <AnimatedShieldMark
                        size={42}
                        variant={card.variant}
                        expression={card.expression}
                      />
                    </div>

                    <div className="min-w-0 flex-1 relative z-10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-[var(--sa-text)]">
                          {a.roleCards[card.role].title} {a.demoSuffix}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold"
                          style={{
                            color: card.accent,
                            backgroundColor: card.softBg,
                          }}
                        >
                          {a.roleCards[card.role].badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--sa-text-secondary)] leading-snug">
                        {a.roleCards[card.role].subtitle}
                      </p>
                      {info && (
                        <div className="mt-1.5 text-[10px] font-mono-tabular text-[var(--sa-text-muted)] truncate">
                          {info.email}
                        </div>
                      )}
                    </div>

                    <div
                      className="relative z-10 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5"
                      style={{
                        backgroundColor: card.softBg,
                        color: card.accent,
                      }}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
