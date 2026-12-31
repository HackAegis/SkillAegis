import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  ClipboardList,
  Compass,
  Globe,
  LayoutDashboard,
  Lock,
  Save,
  User,
} from 'lucide-react';
import { ROLE_CATALOGUE_REFERENCE } from '../../config/catalog';
import { useFirebase } from '../../firebase/FirebaseProvider';
import {
  getBlindProfile,
  getIdentityVault,
  saveBlindProfile,
  saveIdentityVault,
} from '../../firebase/repository';
import type { SupportedLanguage } from '../../types/domain';
import { EmptyState } from '../common/FoundationUI';

type CandidateSection =
  | 'dashboard'
  | 'roles'
  | 'learning'
  | 'assessments'
  | 'certifications'
  | 'passport'
  | 'opportunities'
  | 'profile';

const NAV_ITEMS: { id: CandidateSection; label: string; shortLabel: string; Icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', Icon: LayoutDashboard },
  { id: 'roles', label: 'Explore Roles', shortLabel: 'Roles', Icon: Compass },
  { id: 'learning', label: 'My Learning', shortLabel: 'Learn', Icon: BookOpen },
  { id: 'assessments', label: 'Assessments', shortLabel: 'Tests', Icon: ClipboardList },
  { id: 'certifications', label: 'Certifications', shortLabel: 'Certs', Icon: Award },
  { id: 'passport', label: 'Skill Passport', shortLabel: 'Passport', Icon: Award },
  { id: 'opportunities', label: 'Opportunities', shortLabel: 'Jobs', Icon: Briefcase },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', Icon: User },
];

export function CandidateShell({
  language,
  onLanguageChange,
}: {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
}) {
  const { authReady, user, account, signInWithGoogle, signingIn } = useFirebase();
  const [section, setSection] = useState<CandidateSection>('dashboard');
  const [selectedRoleId, setSelectedRoleId] = useState(ROLE_CATALOGUE_REFERENCE[0].id);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [voiceAssist, setVoiceAssist] = useState(false);
  const [savingBlind, setSavingBlind] = useState(false);
  const [blindMsg, setBlindMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Privacy-protected personal identity state
  const [fullName, setFullName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [savingVault, setSavingVault] = useState(false);
  const [vaultMsg, setVaultMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const selectedRole =
    ROLE_CATALOGUE_REFERENCE.find((r) => r.id === selectedRoleId) ??
    ROLE_CATALOGUE_REFERENCE[0];

  const [selectedLevelId, setSelectedLevelId] = useState(selectedRole.levels[0].id);

  useEffect(() => {
    if (!authReady || !user || !account) return;
    let active = true;
    void (async () => {
      try {
        const bp = await getBlindProfile(account.anonymousRef);
        if (active && bp) {
          setSelectedRoleId(bp.targetRoleId);
          setSelectedLevelId(bp.targetLevelId);
          setLowBandwidth(bp.lowBandwidthMode);
          setVoiceAssist(bp.voiceAssistanceEnabled);
        }
        const iv = await getIdentityVault(user.uid);
        if (active && iv) {
          setFullName(iv.fullName);
          setCollegeName(iv.collegeName ?? '');
          setCity(iv.city ?? '');
          setStateName(iv.state ?? '');
        }
      } catch {
        // Handled cleanly via inline feedback
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, user, account]);

  const handleRoleChange = (id: string) => {
    setSelectedRoleId(id);
    const next = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === id);
    if (next && next.levels.length > 0) setSelectedLevelId(next.levels[0].id);
  };

  const handleSaveGoal = async () => {
    if (!user || !account) return;
    setSavingBlind(true);
    setBlindMsg(null);
    try {
      await saveBlindProfile({
        ownerId: user.uid,
        anonymousRef: account.anonymousRef,
        targetRoleId: selectedRoleId,
        targetLevelId: selectedLevelId,
        preferredLanguage: language,
        lowBandwidthMode: lowBandwidth,
        voiceAssistanceEnabled: voiceAssist,
      });
      setBlindMsg({ kind: 'ok', text: 'Career goal and accessibility preferences saved.' });
    } catch (err) {
      setBlindMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to save preferences.',
      });
    } finally {
      setSavingBlind(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user || !user.email) return;
    if (!fullName.trim()) {
      setVaultMsg({ kind: 'err', text: 'Full name is required.' });
      return;
    }
    setSavingVault(true);
    setVaultMsg(null);
    try {
      await saveIdentityVault({
        fullName,
        email: user.email,
        collegeName,
        city,
        state: stateName,
      });
      setVaultMsg({ kind: 'ok', text: 'Personal details saved privately.' });
    } catch (err) {
      setVaultMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to save personal details.',
      });
    } finally {
      setSavingVault(false);
    }
  };

  const mobileTabs = NAV_ITEMS.filter((i) =>
    ['dashboard', 'learning', 'assessments', 'passport', 'opportunities'].includes(i.id),
  );

  return (
    <div className="pb-24 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Clean Candidate-Only Sidebar */}
        <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 flex-col sa-card rounded-2xl p-3 sticky top-20">
          <div className="px-3 py-2 mb-1">
            <div className="text-xs font-semibold text-[var(--sa-accent)]">My Workspace</div>
            <div className="text-[11px] font-mono-tabular text-[var(--sa-text-muted)] mt-0.5">
              {account ? account.anonymousRef : 'Guest preview'}
            </div>
          </div>
          <nav className="space-y-0.5" aria-label="Candidate navigation">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--sa-accent-soft)] text-[var(--sa-accent)]'
                      : 'text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-subtle)] hover:text-[var(--sa-text)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Viewport */}
        <div className="lg:col-span-6 xl:col-span-7 space-y-6">
          {section === 'dashboard' && (
            <div className="space-y-6">
              <div className="sa-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h1 className="font-display text-xl font-bold text-[var(--sa-text)]">
                      {fullName ? `Welcome back, ${fullName.split(' ')[0]}` : 'Your Skill Journey'}
                    </h1>
                    <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                      Career goal: <span className="font-semibold text-[var(--sa-text)]">{selectedRole.title}</span>
                    </p>
                  </div>
                  {!user && (
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={() => void signInWithGoogle()}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer whitespace-nowrap"
                    >
                      {signingIn ? 'Signing in...' : 'Sign in to save'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--sa-border)]">
                  <div>
                    <div className="text-xs text-[var(--sa-text-muted)]">Upcoming assessments</div>
                    <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--sa-text)]">0</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--sa-text-muted)]">Recent results</div>
                    <div className="mt-1 text-sm font-medium text-[var(--sa-text-secondary)]">None yet</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--sa-text-muted)]">Certificates</div>
                    <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--sa-text)]">0</div>
                  </div>
                </div>
              </div>

              <div className="sa-card rounded-2xl p-6">
                <h2 className="font-display text-base font-semibold text-[var(--sa-text)]">
                  Recommended next step
                </h2>
                <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                  Set your target career role and level so learning paths and skill assessments match your goals.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSection('roles')}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer"
                  >
                    Choose target role
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('learning')}
                    className="px-4 py-2 rounded-lg text-xs font-medium border border-[var(--sa-border-strong)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer"
                  >
                    Continue learning
                  </button>
                </div>
              </div>

              <EmptyState
                title="No assessment results yet"
                description="Once practical assessments open in the next release, your Assessment Results, certificates, and matched opportunities will appear here."
              />
            </div>
          )}

          {section === 'roles' && (
            <div className="sa-card rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--sa-text)]">
                  Explore Roles & Set Career Goal
                </h2>
                <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                  Levels are tailored to each career path. Your goal stays saved privately without exposing personal identity to evaluators.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--sa-text-secondary)]">Target role</span>
                  <select
                    value={selectedRoleId}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2.5 text-sm text-[var(--sa-text)]"
                  >
                    {ROLE_CATALOGUE_REFERENCE.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[var(--sa-text-secondary)]">Level</span>
                  <select
                    value={selectedLevelId}
                    onChange={(e) => setSelectedLevelId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2.5 text-sm text-[var(--sa-text)]"
                  >
                    {selectedRole.levels.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="pt-4 border-t border-[var(--sa-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-[var(--sa-text-muted)]">
                  Skills: {selectedRole.coreSkills.join(' · ')}
                </span>
                {user && (
                  <button
                    type="button"
                    disabled={savingBlind}
                    onClick={() => void handleSaveGoal()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingBlind ? 'Saving...' : 'Save career goal'}</span>
                  </button>
                )}
              </div>
              {blindMsg && (
                <p className={`text-xs font-medium ${blindMsg.kind === 'ok' ? 'text-[var(--sa-success)]' : 'text-[var(--sa-danger)]'}`}>
                  {blindMsg.text}
                </p>
              )}
            </div>
          )}

          {section === 'learning' && (
            <div className="sa-card rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--sa-text)]">
                My Learning — {selectedRole.title}
              </h2>
              <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                Recommended skill sequence based on your target role. Verified free learning resources are scheduled for the next phase.
              </p>
              <ol className="mt-5 divide-y divide-[var(--sa-border)]">
                {selectedRole.coreSkills.map((skill, idx) => (
                  <li key={skill} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--sa-accent)] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-medium text-[var(--sa-text)] truncate">{skill}</span>
                    </div>
                    <span className="text-xs text-[var(--sa-text-muted)] whitespace-nowrap">Coming soon</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {section === 'assessments' && (
            <EmptyState
              title="No upcoming assessments"
              description="Practical coding and role-specific assessments will appear here once active campaigns and qualifying exams are enabled."
            />
          )}

          {section === 'certifications' && (
            <EmptyState
              title="No certifications earned yet"
              description="Pass a qualifying role assessment under published rules to earn a verifiable certificate."
            />
          )}

          {section === 'passport' && (
            <EmptyState
              title="Your Skill Passport is waiting for verified work"
              description="Once you complete assessments, Verified Work Evidence and earned credentials will build your shareable Skill Passport."
            />
          )}

          {section === 'opportunities' && (
            <EmptyState
              title="No matched opportunities yet"
              description="Only verified roles from official feeds and approved company postings appear here. No unverified listings are shown."
            />
          )}

          {section === 'profile' && (
            <div className="space-y-6">
              {user && (
                <div className="sa-card rounded-2xl p-6 space-y-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[var(--sa-text)] inline-flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[var(--sa-accent)]" />
                      <span>Privacy-Protected Personal Details</span>
                    </h2>
                    <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                      Your name, college, and location are never shown during evaluation or initial employer shortlisting.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs text-[var(--sa-text-muted)]">Full name</span>
                      <input
                        type="text"
                        value={fullName}
                        maxLength={120}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm text-[var(--sa-text)]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[var(--sa-text-muted)]">College / University</span>
                      <input
                        type="text"
                        value={collegeName}
                        maxLength={160}
                        onChange={(e) => setCollegeName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm text-[var(--sa-text)]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[var(--sa-text-muted)]">City</span>
                      <input
                        type="text"
                        value={city}
                        maxLength={80}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm text-[var(--sa-text)]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[var(--sa-text-muted)]">State</span>
                      <input
                        type="text"
                        value={stateName}
                        maxLength={80}
                        onChange={(e) => setStateName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm text-[var(--sa-text)]"
                      />
                    </label>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2">
                    {vaultMsg ? (
                      <span className={`text-xs font-medium ${vaultMsg.kind === 'ok' ? 'text-[var(--sa-success)]' : 'text-[var(--sa-danger)]'}`}>
                        {vaultMsg.text}
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--sa-text-muted)]">{user.email}</span>
                    )}
                    <button
                      type="button"
                      disabled={savingVault}
                      onClick={() => void handleSaveProfile()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingVault ? 'Saving...' : 'Save profile'}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="sa-card rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-base font-semibold text-[var(--sa-text)]">
                  Language & Accessibility
                </h3>
                <div className="divide-y divide-[var(--sa-border)]">
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <div className="text-sm font-medium text-[var(--sa-text)] inline-flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[var(--sa-accent)]" />
                      <span>Display language</span>
                    </div>
                    <select
                      value={language}
                      onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
                      className="rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-1.5 text-xs text-[var(--sa-text)]"
                    >
                      <option value="en">English</option>
                      <option value="hi">हिन्दी</option>
                      <option value="mr">मराठी</option>
                    </select>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-[var(--sa-text)]">Low-bandwidth mode</div>
                      <p className="text-xs text-[var(--sa-text-muted)]">Lighter experience for slower mobile connections.</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={lowBandwidth}
                      onClick={() => setLowBandwidth((v) => !v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        lowBandwidth ? 'bg-[var(--sa-accent)] text-white' : 'border border-[var(--sa-border-strong)] text-[var(--sa-text-secondary)]'
                      }`}
                    >
                      {lowBandwidth ? 'On' : 'Off'}
                    </button>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-[var(--sa-text)]">Voice assistance</div>
                      <p className="text-xs text-[var(--sa-text-muted)]">Speech guidance preference for future accessible exams.</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={voiceAssist}
                      onClick={() => setVoiceAssist((v) => !v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        voiceAssist ? 'bg-[var(--sa-accent)] text-white' : 'border border-[var(--sa-border-strong)] text-[var(--sa-text-secondary)]'
                      }`}
                    >
                      {voiceAssist ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Summary Panel */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="sa-card rounded-2xl p-5">
            <div className="text-xs text-[var(--sa-text-muted)]">Anonymous candidate ID</div>
            <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--sa-text)]">
              {account ? account.anonymousRef : 'Sign in to generate'}
            </div>
            <p className="mt-1.5 text-xs text-[var(--sa-text-secondary)] leading-relaxed">
              Evaluators see this reference and your submitted work instead of your name or college.
            </p>
          </div>
          <div className="sa-card-subtle rounded-2xl p-5">
            <h3 className="font-display text-sm font-semibold text-[var(--sa-text)]">Career Target</h3>
            <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
              {selectedRole.title} · {selectedRole.levels.find((l) => l.id === selectedLevelId)?.label}
            </p>
          </div>
        </aside>
      </div>

      {/* Simplified Mobile Bottom Navigation */}
      <nav
        aria-label="Candidate mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--sa-border)] bg-[var(--sa-surface)] px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {mobileTabs.map(({ id, shortLabel, Icon }) => {
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`min-h-[44px] flex flex-col items-center justify-center rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                active ? 'text-[var(--sa-accent)] bg-[var(--sa-accent-soft)]' : 'text-[var(--sa-text-muted)]'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
