import type { CSSProperties } from 'react';
import { Lock, LogIn } from 'lucide-react';
import { KeycapButton } from '../ui/KeycapButton';
import { SkillAegisIcon } from './BrandMark';
import { AnimatedShieldMark } from '../visuals/AnimatedShieldMark';

export function AuthLoadingScreen() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div
        style={{ '--sa-card-glow': 'rgba(160, 92, 255, 0.24)' } as CSSProperties}
        className="sa-card-pattern relative overflow-hidden rounded-3xl p-8 max-w-sm w-full text-center space-y-4"
        aria-busy="true"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
          style={{
            background: 'linear-gradient(90deg, transparent, #A05CFF, transparent)',
          }}
        />
        <div className="flex justify-center">
          <SkillAegisIcon size={58} rounded="2xl" glow />
        </div>
        <div className="h-1.5 w-28 mx-auto rounded-full bg-[var(--sa-surface-muted)] overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-[var(--sa-accent)] animate-pulse" />
        </div>
        <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">
          Checking your session
        </h2>
        <p className="text-xs text-[var(--sa-text-secondary)]">
          Verifying account permissions before loading your workspace.
        </p>
      </div>
    </div>
  );
}

export function AccessDeniedScreen({
  title = 'Access restricted',
  description = 'Your current account does not have permission to view this workspace.',
  isSignedIn,
  onSignIn,
  onGoHome,
}: {
  title?: string;
  description?: string;
  isSignedIn: boolean;
  onSignIn?: () => void;
  onGoHome: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div
        style={{ '--sa-card-glow': 'rgba(251, 59, 102, 0.24)' } as CSSProperties}
        className="sa-card-pattern relative overflow-hidden rounded-3xl p-8 max-w-md w-full text-center space-y-4"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
          style={{
            background: 'linear-gradient(90deg, transparent, #FB3B66, transparent)',
          }}
        />
        <div className="flex justify-center">
          <AnimatedShieldMark size={54} variant="coral" expression="focus" />
        </div>
        <div className="w-10 h-10 rounded-xl bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] mx-auto flex items-center justify-center border border-[var(--sa-danger)]/20">
          <Lock className="w-4 h-4" />
        </div>
        <h1 className="font-display text-xl font-extrabold text-[var(--sa-text)]">{title}</h1>
        <p className="text-sm text-[var(--sa-text-secondary)] leading-relaxed">{description}</p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {!isSignedIn && onSignIn && (
            <KeycapButton variant="primary" size="sm" onClick={onSignIn}>
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in with Google</span>
            </KeycapButton>
          )}
          <KeycapButton variant="secondary" size="sm" onClick={onGoHome}>
            <span>Return home</span>
          </KeycapButton>
        </div>
      </div>
    </div>
  );
}
