import { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import {
  CHECKLIST_STORAGE_KEY,
  INITIAL_CHECKLIST_TASKS,
} from './data/checklistData';
import type {
  ChecklistStatePayload,
  ChecklistTask,
  SupportedLanguage,
  ThemeMode,
  UserRole,
} from './types/domain';
import { useDemo } from './context/DemoContext';
import { usePreferences } from './context/PreferencesContext';
import { AuthModal } from './components/auth/AuthModal';
import { AccessibilityPopover } from './components/common/AccessibilityPopover';
import { BottomDockNav } from './components/common/BottomDockNav';
import { SkillAegisIcon } from './components/common/BrandMark';
import { DemoBadge } from './components/common/DemoBadge';
import { LanguageDropdown } from './components/common/LanguageDropdown';
import { NotificationBell } from './components/common/NotificationBell';
import { OfflineBanner } from './components/common/OfflineBanner';
import { PredictiveArcFooter } from './components/common/PredictiveArcFooter';
import { ThemeToggle } from './components/common/FoundationUI';
import { AccessDeniedScreen, AuthLoadingScreen } from './components/common/AccessViews';
import { PublicWebsite } from './components/public/PublicWebsite';
import { CandidateWorkspace } from './components/workspaces/CandidateWorkspace';
import { EmployerWorkspace } from './components/workspaces/EmployerWorkspace';
import { ReviewerWorkspace } from './components/workspaces/ReviewerWorkspace';
import { AdminWorkspace } from './components/workspaces/AdminWorkspace';

const THEME_STORAGE_KEY = 'skill_aegis_theme_v2';

type AppRoute = '/' | '/app' | '/company' | '/reviewer' | '/admin';

function resolveRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/admin')) return '/admin';
  if (pathname.startsWith('/reviewer')) return '/reviewer';
  if (pathname.startsWith('/company') || pathname.startsWith('/employer')) return '/company';
  if (pathname.startsWith('/app') || pathname.startsWith('/candidate')) return '/app';
  return '/';
}

function roleHomeRoute(role: UserRole): AppRoute {
  if (role === 'admin') return '/admin';
  if (role === 'reviewer') return '/reviewer';
  if (role === 'employer') return '/company';
  return '/app';
}

function loadChecklistState(): { tasks: ChecklistTask[]; lastSavedAt: string } {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ChecklistStatePayload>;
      if (Array.isArray(parsed.tasks) && parsed.tasks.length > 0) {
        return {
          tasks: parsed.tasks as ChecklistTask[],
          lastSavedAt: typeof parsed.lastSavedAt === 'string' ? parsed.lastSavedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fallback safely to initial baseline
  }
  return {
    tasks: INITIAL_CHECKLIST_TASKS,
    lastSavedAt: new Date().toISOString(),
  };
}

export default function App() {
  const { ready, currentUser, logout, updateProfile, loginAsDemoRole } = useDemo();
  const { language, setLanguage, t } = usePreferences();

  const [route, setRoute] = useState<AppRoute>(() => resolveRoute(window.location.pathname));
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [activeSection, setActiveSection] = useState<string>('home');

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage error
    }
    return 'dark';
  });

  const [checklistState, setChecklistState] = useState<{
    tasks: ChecklistTask[];
    lastSavedAt: string;
  }>(() => loadChecklistState());

  useEffect(() => {
    const onPop = () => setRoute(resolveRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  useEffect(() => {
    if (route !== '/') return;
    const ids = ['home', 'how-it-works', 'explore-skills', 'for-companies', 'resources'];
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, [route]);

  const navigate = (next: AppRoute, hash?: string) => {
    const url = hash ? `${next}${hash}` : next;
    window.history.pushState({}, '', url);
    setRoute(next);
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash.replace('#', ''))?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const persistChecklist = (nextTasks: ChecklistTask[]) => {
    const ts = new Date().toISOString();
    setChecklistState({ tasks: nextTasks, lastSavedAt: ts });
    try {
      const payload: ChecklistStatePayload = {
        schemaVersion: 1,
        projectName: 'Skill-Aegis',
        lastSavedAt: ts,
        tasks: nextTasks,
      };
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota error
    }
  };

  const handleUpdateTask = (id: string, patch: Partial<ChecklistTask>) => {
    persistChecklist(
      checklistState.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );
  };

  const handleLanguageChange = (next: SupportedLanguage) => {
    setLanguage(next);
    if (currentUser?.role === 'candidate') updateProfile({ preferredLanguage: next });
  };

  const handleAuthenticated = (role: UserRole) => {
    setAuthModalMode(null);
    navigate(roleHomeRoute(role));
  };

  const openCandidateFlow = () => {
    if (currentUser) navigate(roleHomeRoute(currentUser.role));
    else setAuthModalMode('register');
  };

  const openEmployerFlow = () => {
    if (currentUser && (currentUser.role === 'employer' || currentUser.role === 'admin')) {
      navigate('/company');
    } else {
      const res = loginAsDemoRole('employer');
      if (res.ok) navigate('/company');
      else setAuthModalMode('login');
    }
  };

  // Demo-level frontend route guards (NOT production security)
  const canAccessCandidate = Boolean(currentUser && (currentUser.role === 'candidate' || currentUser.role === 'admin'));
  const canAccessEmployer = Boolean(currentUser && (currentUser.role === 'employer' || currentUser.role === 'admin'));
  const canAccessReviewer = Boolean(currentUser && (currentUser.role === 'reviewer' || currentUser.role === 'admin'));
  const canAccessAdmin = Boolean(currentUser && currentUser.role === 'admin');

  const renderMainContent = () => {
    if (route === '/') {
      return (
        <PublicWebsite
          language={language}
          onLanguageChange={handleLanguageChange}
          onStartCandidate={openCandidateFlow}
          onStartEmployer={openEmployerFlow}
        />
      );
    }

    if (!ready) return <AuthLoadingScreen />;

    if (route === '/app') {
      if (!canAccessCandidate) {
        return (
          <AccessDeniedScreen
            title="Candidate workspace"
            description="Sign in with a candidate demo account or register a new local demo profile to access assessments, skill gaps, and opportunities."
            isSignedIn={Boolean(currentUser)}
            onSignIn={() => setAuthModalMode('login')}
            onGoHome={() => navigate('/')}
          />
        );
      }
      return <CandidateWorkspace />;
    }

    if (route === '/company') {
      if (!canAccessEmployer) {
        return (
          <AccessDeniedScreen
            title="Company workspace restricted"
            description="Sign in with the Employer demo account to manage jobs, question banks, assessments, and blind shortlisting."
            isSignedIn={Boolean(currentUser)}
            onSignIn={() => setAuthModalMode('login')}
            onGoHome={() => navigate('/')}
          />
        );
      }
      return <EmployerWorkspace />;
    }

    if (route === '/reviewer') {
      if (!canAccessReviewer) {
        return (
          <AccessDeniedScreen
            title="Reviewer workspace restricted"
            description="Sign in with the Reviewer demo account to inspect WorkDNA evidence, FairScore rubrics, and appeals."
            isSignedIn={Boolean(currentUser)}
            onSignIn={() => setAuthModalMode('login')}
            onGoHome={() => navigate('/')}
          />
        );
      }
      return <ReviewerWorkspace />;
    }

    if (route === '/admin') {
      if (!canAccessAdmin) {
        return (
          <AccessDeniedScreen
            title="Admin demo workspace restricted"
            description="Sign in with the Admin demo account to moderate questions, review companies, inspect analytics, or export/reset demo data."
            isSignedIn={Boolean(currentUser)}
            onSignIn={() => setAuthModalMode('login')}
            onGoHome={() => navigate('/')}
          />
        );
      }
      return (
        <AdminWorkspace
          tasks={checklistState.tasks}
          lastSavedAt={checklistState.lastSavedAt}
          onUpdateTask={handleUpdateTask}
          onImportTasks={persistChecklist}
          onResetChecklist={() => persistChecklist(INITIAL_CHECKLIST_TASKS)}
          onSwitchWorkspace={(nextPath) => navigate(nextPath)}
        />
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--sa-canvas)] text-[var(--sa-text)] transition-colors duration-200">
      {/* Minimal top header — primary navigation & My Workspace KeycapButton live exclusively in BottomDockNav */}
      <header className="sticky top-0 z-40 h-16 border-b border-[var(--sa-border)]/75 bg-[var(--sa-canvas)]/82 dark:bg-[#050507]/82 backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="sa-nav-btn inline-flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl border border-transparent font-display text-lg font-extrabold tracking-tight text-[var(--sa-text)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkillAegisIcon size={34} rounded="xl" />
              <span>SkillAegis</span>
            </button>
            {route === '/' && currentUser && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono-tabular text-[var(--sa-accent)] font-semibold whitespace-nowrap">
                <span aria-hidden="true" className="text-[var(--sa-text-muted)]">·</span>
                {currentUser.anonymousRef}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!currentUser ? (
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="sa-nav-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--sa-border-strong)]/70 bg-[var(--sa-surface)]/90 text-[var(--sa-text)] cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.demoAccounts}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModalMode('login')}
                  className="sa-nav-btn hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--sa-border-strong)]/70 bg-[var(--sa-surface)]/90 text-[var(--sa-text)] cursor-pointer whitespace-nowrap"
                >
                  {t.switchRole}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  aria-label={t.signOut}
                  className="sa-nav-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--sa-border-strong)]/70 bg-[var(--sa-surface)]/90 text-[var(--sa-text)] cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.signOut}</span>
                </button>
                <NotificationBell onNavigate={(nextPath) => navigate(nextPath)} />
              </>
            )}
            <AccessibilityPopover />
            <LanguageDropdown
              value={language}
              label={t.languageLabel}
              onChange={handleLanguageChange}
            />
            <ThemeToggle
              theme={theme}
              onToggle={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            />
          </div>
        </div>
      </header>

      <OfflineBanner />

      {/* Workspace context strip (only on authenticated workspace routes — keeps home Hero flush & full-bleed) */}
      {route !== '/' && (
        <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex flex-wrap items-center gap-2 text-xs text-[var(--sa-text-muted)]">
          <span>
            {route === '/app'
              ? t.candidateWorkspace
              : route === '/company'
                ? t.employerWorkspace
                : route === '/reviewer'
                  ? t.reviewerWorkspace
                  : t.adminWorkspace}
          </span>
          {currentUser && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-[var(--sa-accent)] font-semibold">{currentUser.anonymousRef}</span>
              <span className="capitalize">({currentUser.role})</span>
            </>
          )}
          <DemoBadge
            label={currentUser?.authProvider === 'firebase_google' ? 'Google Auth · Local Data' : 'Firebase Auth + Local Demo'}
            tone={currentUser?.authProvider === 'firebase_google' ? 'success' : 'info'}
          />
        </div>
      )}

      <main
        className={
          route === '/'
            ? 'relative z-10 flex-1 w-full'
            : 'relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-16'
        }
      >
        {renderMainContent()}
      </main>

      <PredictiveArcFooter
        onNavigate={navigate}
        onStartCandidate={openCandidateFlow}
        onStartEmployer={openEmployerFlow}
      />

      <BottomDockNav
        activeSection={activeSection}
        isSignedIn={Boolean(currentUser)}
        isWorkspaceRoute={route !== '/'}
        labels={{
          home: t.navHome,
          roles: t.navExploreRoles,
          howItWorks: t.navHowItWorks,
          companies: t.navForCompanies,
          resources: t.navResources,
          workspace: t.myWorkspace,
          signIn: t.signIn,
        }}
        onNavigateHome={() => navigate('/', '#home')}
        onNavigateRoles={() => navigate('/', '#explore-skills')}
        onNavigateHowItWorks={() => navigate('/', '#how-it-works')}
        onNavigateCompanies={() => navigate('/', '#for-companies')}
        onNavigateResources={() => navigate('/', '#resources')}
        onNavigatePrimary={() => {
          if (currentUser) navigate(roleHomeRoute(currentUser.role));
          else setAuthModalMode('login');
        }}
      />

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}
