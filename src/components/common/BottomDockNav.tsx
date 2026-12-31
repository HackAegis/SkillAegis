import {
  BookOpen,
  Building2,
  Compass,
  Home,
  Layers,
  LayoutDashboard,
  LogIn,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { KeycapButton } from '../ui/KeycapButton';

export interface DockNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}

export interface BottomDockNavProps {
  activeSection: string;
  isSignedIn: boolean;
  isWorkspaceRoute: boolean;
  labels: {
    home: string;
    roles: string;
    howItWorks: string;
    companies: string;
    resources: string;
    workspace: string;
    signIn: string;
  };
  onNavigateHome: () => void;
  onNavigateRoles: () => void;
  onNavigateHowItWorks: () => void;
  onNavigateCompanies: () => void;
  onNavigateResources: () => void;
  onNavigatePrimary: () => void;
}

/**
 * Floating obsidian frosted bottom dock navbar hosting all main site navigation
 * and the glowing horizontal KeycapButton ("My Workspace" / "Sign In").
 */
export function BottomDockNav({
  activeSection,
  isSignedIn,
  isWorkspaceRoute,
  labels,
  onNavigateHome,
  onNavigateRoles,
  onNavigateHowItWorks,
  onNavigateCompanies,
  onNavigateResources,
  onNavigatePrimary,
}: BottomDockNavProps) {
  const reduced = useReducedMotion();

  const items: DockNavItem[] = [
    {
      id: 'home',
      label: labels.home,
      icon: <Home className="w-[18px] h-[18px]" />,
      active: !isWorkspaceRoute && activeSection === 'home',
      onClick: onNavigateHome,
    },
    {
      id: 'how-it-works',
      label: labels.howItWorks,
      icon: <Layers className="w-[18px] h-[18px]" />,
      active: !isWorkspaceRoute && activeSection === 'how-it-works',
      onClick: onNavigateHowItWorks,
    },
    {
      id: 'explore-skills',
      label: labels.roles,
      icon: <Compass className="w-[18px] h-[18px]" />,
      active: !isWorkspaceRoute && activeSection === 'explore-skills',
      onClick: onNavigateRoles,
    },
    {
      id: 'for-companies',
      label: labels.companies,
      icon: <Building2 className="w-[18px] h-[18px]" />,
      active: !isWorkspaceRoute && activeSection === 'for-companies',
      onClick: onNavigateCompanies,
    },
    {
      id: 'resources',
      label: labels.resources,
      icon: <BookOpen className="w-[18px] h-[18px]" />,
      active: !isWorkspaceRoute && activeSection === 'resources',
      onClick: onNavigateResources,
    },
  ];

  const primaryLabel = isSignedIn ? labels.workspace : labels.signIn;

  return (
    <nav
      aria-label="Primary bottom navigation dock"
      className="fixed bottom-3 sm:bottom-4 inset-x-0 z-40 flex justify-center px-3 pointer-events-none"
    >
      <div className="pointer-events-auto sa-glass-dock inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-2xl max-w-full overflow-visible">
        {items.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={item.onClick}
            aria-label={item.label}
            aria-current={item.active ? 'page' : undefined}
            whileHover={reduced ? undefined : { y: -4, scale: 1.08 }}
            whileTap={reduced ? undefined : { y: 1, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className={`sa-nav-btn group relative flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-10 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-accent)] ${
              item.active
                ? 'bg-indigo-100/95 border-indigo-500/45 text-indigo-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_0_rgba(67,56,202,0.28)] dark:bg-[var(--sa-accent-soft)] dark:border-purple-400/50 dark:text-purple-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_0_18px_-4px_rgba(160,92,255,0.5)]'
                : 'border-transparent text-slate-800 dark:text-[var(--sa-text-secondary)]'
            }`}
          >
            <span className="transition-transform duration-200 group-hover:scale-110">
              {item.icon}
            </span>
            <span className="hidden lg:inline">{item.label}</span>
            {/* Hover tooltip on compact screens */}
            <span className="lg:hidden pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-[#111116] border border-slate-700/60 dark:border-white/15 text-white text-[10px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shadow-xl">
              {item.label}
            </span>
            {item.active && (
              <span
                aria-hidden="true"
                className="w-4 h-0.5 rounded-full bg-indigo-600 dark:bg-[var(--sa-accent)] dark:shadow-[0_0_8px_#A05CFF] absolute bottom-0.5 left-1/2 -translate-x-1/2"
              />
            )}
          </motion.button>
        ))}

        <span
          aria-hidden="true"
          className="w-px h-7 bg-[var(--sa-border-strong)] mx-1 sm:mx-1.5 shrink-0"
        />

        <div className="shrink-0 pr-0.5">
          <KeycapButton
            variant="primary"
            size="xs"
            onClick={onNavigatePrimary}
            ariaLabel={primaryLabel}
          >
            {isSignedIn ? (
              <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <LogIn className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">{primaryLabel}</span>
          </KeycapButton>
        </div>
      </div>
    </nav>
  );
}
