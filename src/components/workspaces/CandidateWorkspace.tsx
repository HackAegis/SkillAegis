import React, { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Compass,
  FileSearch,
  LayoutDashboard,
  Map,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import { ROLE_CATALOGUE_REFERENCE } from '../../config/catalog';
import { getLevelLabel, getRoleLabel, useDemo } from '../../context/DemoContext';
import { usePreferences } from '../../context/PreferencesContext';
import {
  analyzeProjectEvidence,
  analyzeSkillGaps,
  matchJobsForCandidate,
} from '../../services/intelligenceEngine';
import type { DifficultyLevel } from '../../types/domain';
import type { AssessmentSubmission, DemoAssessment, JobMatchResult } from '../../types/demo';
import { AuthenticityBadge, DemoBadge } from '../common/DemoBadge';
import { ProgressBar } from '../common/FoundationUI';
import { QrPreview } from '../common/QrPreview';
import { HorizontalBarList } from '../common/SimpleCharts';
import {
  WORKSPACE_THEMES,
  WorkspaceAmbientBg,
  WorkspaceHeroBanner,
  WorkspaceMetricCard,
  WorkspaceSidebarHeader,
} from '../common/WorkspaceShell';
import { AssessmentRunner } from './AssessmentRunner';
import { CodingLab } from './CodingLab';
import { SkillGraphExplorer } from './SkillGraphExplorer';

const NOTES_STORAGE_PREFIX = 'skill_aegis_learning_notes_v1:';

function isValidHttpUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

type CandidateTab =
  | 'dashboard'
  | 'roles'
  | 'profile'
  | 'assessments'
  | 'coding'
  | 'roadmap'
  | 'defense'
  | 'opportunities'
  | 'passport';

const NAV_ITEMS: Array<{ id: CandidateTab; label: string; Icon: React.ElementType }> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'roles', label: 'Explore Roles', Icon: Compass },
  { id: 'profile', label: 'Profile & Proof', Icon: UserRound },
  { id: 'assessments', label: 'Assessments', Icon: ClipboardCheck },
  { id: 'coding', label: 'Coding Lab', Icon: Code2 },
  { id: 'roadmap', label: 'Gaps & Roadmap', Icon: Map },
  { id: 'defense', label: 'Skill Defense', Icon: MessageSquare },
  { id: 'opportunities', label: 'Opportunities', Icon: Briefcase },
  { id: 'passport', label: 'Skill Passport', Icon: Award },
];

export function CandidateWorkspace() {
  const {
    db,
    currentUser,
    currentProfile,
    updateProfile,
    addProjectEvidence,
    removeProjectEvidence,
    addExperienceItem,
    toggleSavedJob,
    startAssessment,
    abandonAttempt,
    createQuickCustomAssessment,
    generateAndSaveRoadmap,
    toggleRoadmapTopic,
    submitSkillDefense,
    submitAppeal,
    issueCertificateIfEligible,
    applyToJob,
  } = useDemo();
  const { t } = usePreferences();

  const [tab, setTab] = useState<CandidateTab>('dashboard');
  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);
  const [lastSubmissionId, setLastSubmissionId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Quick custom assessment generator state
  const [customDifficulty, setCustomDifficulty] = useState<DifficultyLevel>('medium');
  const [customCount, setCustomCount] = useState(4);
  const [customMinutes, setCustomMinutes] = useState(20);

  // Profile form state
  const [projTitle, setProjTitle] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projSkills, setProjSkills] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projRole, setProjRole] = useState('');
  const [projContribution, setProjContribution] = useState('');
  const [projLiveUrl, setProjLiveUrl] = useState('');
  const [projUrlError, setProjUrlError] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState('');
  const [expRole, setExpRole] = useState('');
  const [expOrg, setExpOrg] = useState('');
  const [expDuration, setExpDuration] = useState('');
  const [expHighlights, setExpHighlights] = useState('');

  // Defense & Appeal state
  const [defenseAnswers, setDefenseAnswers] = useState<Record<string, string>>({});
  const [appealDraft, setAppealDraft] = useState('');

  // Verification lookup & Public Profile Preview
  const [verifyQuery, setVerifyQuery] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [visibility, setVisibility] = useState({
    showHeadline: true,
    showSkills: true,
    showProjects: true,
    showCertificates: true,
    showTimeline: true,
    showEducation: false,
    showLocation: false,
  });

  // Role & Job Discovery filters
  const [roleCategory, setRoleCategory] = useState('All');
  const [jobSearch, setJobSearch] = useState('');
  const [jobRoleFilter, setJobRoleFilter] = useState('ALL');
  const [jobSkillFilter, setJobSkillFilter] = useState('');
  const [jobLocationFilter, setJobLocationFilter] = useState('');
  const [jobMaxExp, setJobMaxExp] = useState<'ALL' | '0' | '1' | '2'>('ALL');
  const [jobModeFilter, setJobModeFilter] = useState<'ALL' | 'Remote' | 'Hybrid' | 'On-site'>('ALL');
  const [jobEligibleOnly, setJobEligibleOnly] = useState(false);
  const [jobSort, setJobSort] = useState<'match' | 'deadline' | 'newest'>('match');
  const [selectedJobMatch, setSelectedJobMatch] = useState<JobMatchResult | null>(null);

  // Offline local learning notes keyed per user+role
  const [noteVersion, setNoteVersion] = useState(0);
  const [notesSavedNotice, setNotesSavedNotice] = useState(false);

  const profile = currentProfile;
  const userSubs = useMemo(
    () =>
      db.submissions
        .filter((s) => s.userId === currentUser?.id)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    [db.submissions, currentUser?.id],
  );
  const activeAttempt = useMemo(
    () =>
      activeAssessmentId
        ? db.inProgressAttempts.find(
            (a) => a.userId === currentUser?.id && a.assessmentId === activeAssessmentId,
          ) ?? null
        : null,
    [activeAssessmentId, currentUser?.id, db.inProgressAttempts],
  );
  const myPendingAttempts = db.inProgressAttempts.filter((a) => a.userId === currentUser?.id);
  const myApps = db.applications.filter((a) => a.userId === currentUser?.id);
  const myCerts = db.certificates.filter((c) => c.userId === currentUser?.id);
  const myRoadmap = db.roadmaps.find((r) => r.userId === currentUser?.id) ?? null;

  const skillGapReport = useMemo(
    () => (profile ? analyzeSkillGaps(profile, db.submissions) : null),
    [profile, db.submissions],
  );
  const evidenceAnalysis = useMemo(
    () => (profile ? analyzeProjectEvidence(profile.projects, profile.targetRoleId) : null),
    [profile],
  );
  const jobMatches = useMemo(
    () => (profile ? matchJobsForCandidate(profile, db.submissions, db.jobs, db.companies) : []),
    [profile, db.submissions, db.jobs, db.companies],
  );

  const selectedSubmission: AssessmentSubmission | null = useMemo(
    () =>
      (lastSubmissionId ? userSubs.find((s) => s.id === lastSubmissionId) : null) ??
      userSubs[0] ??
      null,
    [lastSubmissionId, userSubs],
  );

  const notesKey = currentUser && profile ? `${NOTES_STORAGE_PREFIX}${currentUser.id}:${profile.targetRoleId}` : '';
  const currentLearningNote = useMemo(() => {
    void noteVersion;
    if (!notesKey) return '';
    try {
      return window.localStorage.getItem(notesKey) ?? '';
    } catch {
      return '';
    }
  }, [notesKey, noteVersion]);

  if (!currentUser || !profile) {
    return (
      <div className="sa-card rounded-2xl p-8 text-center text-sm text-[var(--sa-text-secondary)]">
        Please sign in with a candidate demo account to open this workspace.
      </div>
    );
  }

  const profileCompletion = Math.round(
    (([
      profile.fullName.length > 1,
      profile.careerGoal.length > 5,
      Boolean(profile.targetRoleId),
      profile.skills.length >= 2,
      profile.projects.length >= 1,
      profile.city.length > 1,
    ].filter(Boolean).length /
      6) *
      100),
  );

  const notify = (kind: 'ok' | 'err', text: string) => {
    setBanner({ kind, text });
    window.setTimeout(() => setBanner((b) => (b?.text === text ? null : b)), 4500);
  };

  // If currently inside a live assessment runner, render focused view
  if (activeAttempt) {
    const asm = db.assessments.find((a) => a.id === activeAttempt.assessmentId);
    if (asm) {
      return (
        <AssessmentRunner
          assessment={asm}
          attempt={activeAttempt}
          onExit={() => setActiveAssessmentId(null)}
          onSubmitted={(sub) => {
            setActiveAssessmentId(null);
            setLastSubmissionId(sub.id);
            setTab('assessments');
            notify('ok', `Evaluated "${sub.assessmentTitle}" — ${sub.scorePercent}% (${sub.authenticityStatus.toUpperCase()}). Roadmap updated!`);
          }}
        />
      );
    }
  }

  const launchAssessment = (asm: DemoAssessment) => {
    const att = startAssessment(asm.id);
    if (att) setActiveAssessmentId(asm.id);
  };

  const targetRole = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === profile.targetRoleId) ?? ROLE_CATALOGUE_REFERENCE[0];
  const latestScore = userSubs[0]?.scorePercent ?? null;
  const defenseQuestions = selectedSubmission
    ? db.skillDefenseBank.filter((q) => q.roleId === selectedSubmission.roleId).length > 0
      ? db.skillDefenseBank.filter((q) => q.roleId === selectedSubmission.roleId)
      : db.skillDefenseBank.slice(0, 2)
    : [];
  const verifiedCertLookup = verifyQuery.trim()
    ? db.certificates.find((c) => c.credentialId.toLowerCase() === verifyQuery.trim().toLowerCase())
    : undefined;

  const myWorkDNA = db.workDNAEvents.filter((e) => e.userId === currentUser.id).slice(0, 12);

  const localizedTabLabel = (id: CandidateTab, fallback: string) => {
    switch (id) {
      case 'dashboard': return t.tabOverview;
      case 'assessments': return t.tabAssessments;
      case 'coding': return t.tabCodingLab;
      case 'roadmap': return t.tabGapsRoadmap;
      case 'opportunities': return t.tabOpportunities;
      case 'defense': return t.tabDefense;
      case 'passport': return t.tabPassport;
      case 'profile': return t.tabProfile;
      default: return fallback;
    }
  };

  const getSkillProofTier = (skill: string): { label: string; tone: 'neutral' | 'info' | 'success' | 'warning' } => {
    const low = skill.toLowerCase();
    const certified = myCerts.some((c) => {
      if (c.status === 'revoked') return false;
      const sub = db.submissions.find((s) => s.id === c.submissionId);
      return Boolean(
        sub?.skillBreakdown.some((sb) => sb.skill.toLowerCase().includes(low) && sb.scorePercent >= sub.passingScorePercent),
      );
    });
    if (certified) return { label: t.proofTierCertified, tone: 'success' };
    const reviewerBacked = profile.projects.some(
      (p) => p.evidenceStatus === 'reviewed' && p.skillsUsed.some((s) => s.toLowerCase().includes(low)),
    );
    if (reviewerBacked) return { label: t.proofTierReviewer, tone: 'success' };
    const assessmentBacked = userSubs.some((s) =>
      s.skillBreakdown.some((sb) => sb.skill.toLowerCase().includes(low)),
    );
    if (assessmentBacked) return { label: t.proofTierAssessment, tone: 'info' };
    return { label: t.proofTierSelf, tone: 'neutral' };
  };

  const handleSaveNote = (text: string) => {
    try {
      window.localStorage.setItem(notesKey, text);
      setNoteVersion((v) => v + 1);
      setNotesSavedNotice(true);
      window.setTimeout(() => setNotesSavedNotice(false), 1800);
    } catch {
      // Ignore quota errors safely
    }
  };

  return (
    <div className="relative">
      <WorkspaceAmbientBg role="candidate" />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 pb-20 lg:pb-12">
      {/* Sidebar Nav */}
      <aside className="hidden lg:block space-y-4">
        <div className="sa-card-pattern rounded-2xl p-3.5 space-y-1">
          <WorkspaceSidebarHeader
            role="candidate"
            title={profile.anonymousRef}
            subtitle={profile.fullName}
          />
          <div className="px-2 pb-2 mb-1 text-[11px] text-[var(--sa-text-muted)] truncate border-b border-[var(--sa-border)]/70">
            Track: <span className="font-medium text-[var(--sa-text)]">{targetRole.title}</span>
          </div>
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                tab === id
                  ? `${WORKSPACE_THEMES.candidate.activeNavBg} font-semibold shadow-sm`
                  : 'border-transparent text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-muted)] hover:text-[var(--sa-text)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{localizedTabLabel(id, label)}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <div className="space-y-5 min-w-0">
        {/* Mobile Tab Strip */}
        <div className="lg:hidden flex gap-1.5 overflow-x-auto pb-1">
          {NAV_ITEMS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id
                  ? 'bg-[var(--sa-accent)] text-white'
                  : 'bg-[var(--sa-surface)] border border-[var(--sa-border)] text-[var(--sa-text-secondary)]'
              }`}
            >
              {localizedTabLabel(id, label)}
            </button>
          ))}
        </div>

        {banner && (
          <div
            className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
              banner.kind === 'ok'
                ? 'bg-[var(--sa-success-soft)] text-[var(--sa-success)]'
                : 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)]'
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Resume in-progress alert */}
        {myPendingAttempts.length > 0 && (
          <div className="rounded-2xl border border-[var(--sa-warning)]/35 bg-[var(--sa-warning-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[var(--sa-text)]">
              <span className="font-semibold">In-progress assessment saved locally:</span>{' '}
              {db.assessments.find((a) => a.id === myPendingAttempts[0].assessmentId)?.title}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveAssessmentId(myPendingAttempts[0].assessmentId)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
              >
                Resume Attempt
              </button>
              <button
                type="button"
                onClick={() => abandonAttempt(myPendingAttempts[0].attemptId)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)] cursor-pointer"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        {/* ========================= 1. DASHBOARD ========================= */}
        {tab === 'dashboard' && (
          <div className="space-y-5">
            <WorkspaceHeroBanner
              role="candidate"
              eyebrow={`Candidate Track · ${profile.anonymousRef}`}
              title="Candidate Journey Dashboard"
              subtitle="Live skill readiness, verified work evidence, and roadmap progress stored locally in your browser."
              ribbonLabel="Free Track"
              badges={<DemoBadge label="Simulated AI Analysis" tone="info" />}
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <WorkspaceMetricCard
                index={0}
                label="Profile Completion"
                value={`${profileCompletion}%`}
                accentColor="#10B981"
              >
                <ProgressBar value={profileCompletion} />
              </WorkspaceMetricCard>
              <WorkspaceMetricCard
                index={1}
                label="Latest Score"
                value={latestScore !== null ? `${latestScore}%` : '—'}
                subtext={`${userSubs.length} assessment(s)`}
                accentColor="#4F7CFF"
              />
              <WorkspaceMetricCard
                index={2}
                label="Roadmap Progress"
                value={myRoadmap ? `${myRoadmap.progressPercent}%` : '0%'}
                subtext={myRoadmap ? `${myRoadmap.topics.filter((t) => t.completed).length}/${myRoadmap.topics.length} topics` : 'Generate roadmap'}
                accentColor="#A05CFF"
              />
              <WorkspaceMetricCard
                index={3}
                label="Demo Certificates"
                value={myCerts.length}
                subtext={`${myApps.length} application(s)`}
                accentColor="#F59E0B"
              />
            </div>

            {/* Connected Journey Overview */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <div
                style={{ '--sa-card-glow': 'rgba(16, 185, 129, 0.2)' } as React.CSSProperties}
                className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[var(--sa-text)]">
                    Skill Readiness: {targetRole.title}
                  </h2>
                  <button type="button" onClick={() => setTab('roadmap')} className="text-xs font-semibold text-[var(--sa-accent)] hover:underline cursor-pointer">
                    Full Gaps →
                  </button>
                </div>
                <p className="text-xs text-[var(--sa-text-secondary)]">
                  Current readiness: <strong className="text-[var(--sa-text)]">{skillGapReport?.currentLevelLabel}</strong> → Target: <strong className="text-[var(--sa-text)]">{getLevelLabel(profile.targetRoleId, profile.targetLevelId)}</strong> ({skillGapReport?.overallReadinessPercent ?? 0}%).
                </p>
                {skillGapReport && (
                  <HorizontalBarList
                    items={skillGapReport.items.slice(0, 5).map((i) => ({
                      label: i.skill,
                      value: i.currentPercent,
                      target: i.requiredPercent,
                      tone: i.priority === 'critical' ? 'danger' : i.priority === 'moderate' ? 'warning' : 'success',
                    }))}
                  />
                )}
              </div>

              <div className="sa-card rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Recommended Next Steps</h2>
                <div className="space-y-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setTab('assessments')}
                    className="w-full text-left p-3.5 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] hover:border-[var(--sa-accent)] transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-[var(--sa-text)]">
                      {userSubs.length === 0 ? 'Take your first baseline assessment' : 'Retest to verify closed skill gaps'}
                    </div>
                    <div className="text-[var(--sa-text-secondary)] mt-0.5">
                      Scores calculate deterministically and automatically refresh your roadmap.
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('roadmap')}
                    className="w-full text-left p-3.5 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] hover:border-[var(--sa-accent)] transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-[var(--sa-text)]">
                      Priority gaps: {skillGapReport?.prioritySkills.join(', ') || 'None detected!'}
                    </div>
                    <div className="text-[var(--sa-text-secondary)] mt-0.5">
                      Open prioritized learning topics and mark practice tasks complete.
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('opportunities')}
                    className="w-full text-left p-3.5 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] hover:border-[var(--sa-accent)] transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-[var(--sa-text)]">
                      {jobMatches.length} matched sample role(s) available
                    </div>
                    <div className="text-[var(--sa-text-secondary)] mt-0.5">
                      Top match: {jobMatches[0] ? `${jobMatches[0].job.title} (${jobMatches[0].matchPercent}%)` : '—'}.
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Live Application Status Sync from Employer */}
            {myApps.length > 0 && (
              <div className="sa-card rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--sa-text)]">My Demo Applications (Synced Live with Employer Actions)</h2>
                <div className="divide-y divide-[var(--sa-border)]">
                  {myApps.map((app) => {
                    const job = db.jobs.find((j) => j.id === app.jobId);
                    const comp = db.companies.find((c) => c.id === app.companyId);
                    return (
                      <div key={app.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-semibold text-[var(--sa-text)]">{job?.title ?? 'Sample Role'}</div>
                          <div className="text-[var(--sa-text-muted)]">
                            {comp?.name} · Match {app.matchPercent}% · Identity {app.identityRevealed ? 'Revealed (authorized)' : 'Protected (Blind)'}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg font-semibold uppercase tracking-wide text-[11px] ${
                            app.status === 'shortlisted'
                              ? 'bg-[var(--sa-success-soft)] text-[var(--sa-success)]'
                              : app.status === 'rejected'
                                ? 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)]'
                                : 'bg-[var(--sa-accent-soft)] text-[var(--sa-accent)]'
                          }`}
                        >
                          {app.status.replace('_', ' ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================= 2. EXPLORE ROLES ========================= */}
        {tab === 'roles' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Target Role Selection (14 Roles)</h1>
                <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                  Each role has role-appropriate levels. Switching target role immediately recalculates Skill Gaps and Job Matches.
                </p>
              </div>
              <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[var(--sa-surface-muted)]">
                {['All', 'Engineering', 'Data & AI', 'Infrastructure', 'Quality & Security', 'Design & Product'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setRoleCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      roleCategory === cat ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm' : 'text-[var(--sa-text-secondary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ROLE_CATALOGUE_REFERENCE.filter((r) => roleCategory === 'All' || r.category === roleCategory).map((role) => {
                const isSelected = profile.targetRoleId === role.id;
                return (
                  <div
                    key={role.id}
                    className={`sa-card rounded-2xl p-5 space-y-3 border-2 transition-colors ${
                      isSelected ? 'border-[var(--sa-accent)]' : 'border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-medium text-[var(--sa-text-muted)]">{role.category}</div>
                        <h3 className="font-display text-base font-bold text-[var(--sa-text)]">{role.title}</h3>
                      </div>
                      {isSelected && <DemoBadge label="Active Target" tone="success" />}
                    </div>
                    <p className="text-xs text-[var(--sa-text-secondary)] leading-relaxed">{role.summary}</p>
                    <div className="text-[11px] text-[var(--sa-text-muted)]">
                      Core skills: {role.coreSkills.join(' · ')}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--sa-border)]">
                      {role.levels.map((lvl) => {
                        const activeLvl = isSelected && profile.targetLevelId === lvl.id;
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => {
                              updateProfile({ targetRoleId: role.id, targetLevelId: lvl.id });
                              notify('ok', `Target updated to ${role.title} (${lvl.label}). Skill gaps recalculated.`);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                              activeLvl
                                ? 'bg-[var(--sa-accent)] text-white'
                                : 'bg-[var(--sa-surface-muted)] text-[var(--sa-text)] hover:bg-[var(--sa-accent-soft)]'
                            }`}
                          >
                            {lvl.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================= 3. PROFILE & EVIDENCE ========================= */}
        {tab === 'profile' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Profile & Project Evidence</h1>

            <div className="sa-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Candidate Identity & Goals</h2>
              <p className="text-xs text-[var(--sa-text-muted)]">
                Name, college, CGPA, and city stay hidden in blind employer evaluation views.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1">
                  <span className="font-medium text-[var(--sa-text-secondary)]">Full Name</span>
                  <input value={profile.fullName} onChange={(e) => updateProfile({ fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                </label>
                <label className="space-y-1">
                  <span className="font-medium text-[var(--sa-text-secondary)]">City</span>
                  <input value={profile.city} onChange={(e) => updateProfile({ city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                </label>
                <label className="space-y-1">
                  <span className="font-medium text-[var(--sa-text-secondary)]">College Name (hidden in blind view)</span>
                  <input value={profile.collegeName} onChange={(e) => updateProfile({ collegeName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                </label>
                <label className="space-y-1">
                  <span className="font-medium text-[var(--sa-text-secondary)]">{t.educationLabel}</span>
                  <input value={profile.degree ?? ''} onChange={(e) => updateProfile({ degree: e.target.value })} placeholder="e.g. B.Tech Computer Science" className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                </label>
                <label className="space-y-1">
                  <span className="font-medium text-[var(--sa-text-secondary)]">Experience (years)</span>
                  <input type="number" step="0.5" min="0" value={profile.experienceYears} onChange={(e) => updateProfile({ experienceYears: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-medium text-[var(--sa-text-secondary)]">Career Goal</span>
                  <textarea rows={2} value={profile.careerGoal} onChange={(e) => updateProfile({ careerGoal: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                </label>
              </div>
              <div className="pt-2 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[var(--sa-text)]">Skills ({profile.skills.length})</div>
                  <div className="text-[10px] text-[var(--sa-text-muted)]">
                    Proof tiers: {t.proofTierSelf} · {t.proofTierAssessment} · {t.proofTierReviewer} · {t.proofTierCertified}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((sk) => {
                    const tier = getSkillProofTier(sk);
                    return (
                      <span key={sk} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs bg-[var(--sa-accent-soft)] text-[var(--sa-accent)] font-medium">
                        <span>{sk}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase ${
                          tier.tone === 'success'
                            ? 'bg-[var(--sa-success-soft)] text-[var(--sa-success)]'
                            : tier.tone === 'info'
                              ? 'bg-[var(--sa-surface)] text-[var(--sa-accent)]'
                              : 'bg-[var(--sa-surface)] text-[var(--sa-text-muted)]'
                        }`}>
                          {tier.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateProfile({ skills: profile.skills.filter((s) => s !== sk) })}
                          className="hover:text-[var(--sa-danger)] cursor-pointer"
                          aria-label={`Remove ${sk}`}
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
                <div className="flex gap-2 max-w-sm">
                  <input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add skill (e.g. SQL, React, Testing)"
                    className="flex-1 px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-xs text-[var(--sa-text)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = newSkill.trim();
                      if (val && !profile.skills.includes(val)) {
                        updateProfile({ skills: [...profile.skills, val] });
                        setNewSkill('');
                        notify('ok', `Added skill "${val}". Job matches updated.`);
                      }
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Project Evidence + Simulated Analyzer */}
            <div className="sa-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Project Evidence Analyzer</h2>
                <DemoBadge label="Rule-Based Evidence Scan" tone="info" />
              </div>
              {evidenceAnalysis && (
                <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-4 text-xs space-y-2">
                  <div className="font-medium text-[var(--sa-text)]">{evidenceAnalysis.summary}</div>
                  <div className="text-[var(--sa-success)]">Evidenced: {evidenceAnalysis.evidencedSkills.join(', ') || 'None yet'}</div>
                  <div className="text-[var(--sa-warning)]">Needs proof: {evidenceAnalysis.missingSkills.join(', ') || 'All core skills referenced'}</div>
                </div>
              )}

              <div className="space-y-2.5">
                {profile.projects.map((p) => {
                  const status = p.evidenceStatus ?? 'candidate_provided';
                  const statusTone =
                    status === 'reviewed'
                      ? 'success'
                      : status === 'needs_more_evidence'
                        ? 'warning'
                        : 'info';
                  return (
                    <div key={p.id} className="rounded-xl border border-[var(--sa-border)] p-4 flex items-start justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[var(--sa-text)]">{p.title}</span>
                          <DemoBadge label={status.replace(/_/g, ' ')} tone={statusTone} />
                          {p.projectRole && <span className="text-[var(--sa-text-muted)]">· {p.projectRole}</span>}
                        </div>
                        <p className="text-[var(--sa-text-secondary)]">{p.summary}</p>
                        {p.contribution && <p className="text-[var(--sa-text-muted)]"><strong>Contribution:</strong> {p.contribution}</p>}
                        <div className="text-[var(--sa-accent)]">
                          {p.skillsUsed.join(' · ')}
                          {p.technologies && p.technologies.length > 0 ? ` | Stack: ${p.technologies.join(', ')}` : ''}
                        </div>
                        {(p.link || p.liveUrl) && (
                          <div className="flex flex-wrap gap-3 text-[11px] text-[var(--sa-text-muted)]">
                            {p.link && <span>Repo: {p.link}</span>}
                            {p.liveUrl && <span>Demo: {p.liveUrl}</span>}
                          </div>
                        )}
                        {p.reviewerFeedback && (
                          <div className="rounded-lg bg-[var(--sa-accent-soft)] px-2.5 py-1.5 text-[11px] text-[var(--sa-accent)]">
                            Reviewer feedback: {p.reviewerFeedback}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeProjectEvidence(p.id)}
                        className="p-1.5 rounded-lg text-[var(--sa-text-muted)] hover:text-[var(--sa-danger)] cursor-pointer shrink-0"
                        aria-label={`Remove ${p.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--sa-border)] text-xs">
                <input value={projTitle} onChange={(e) => setProjTitle(e.target.value)} placeholder="Project title" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                <input value={projSkills} onChange={(e) => setProjSkills(e.target.value)} placeholder="Skills used (comma-separated)" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                <input value={projTech} onChange={(e) => setProjTech(e.target.value)} placeholder="Technologies (comma-separated, e.g. React, PostgreSQL)" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                <input value={projRole} onChange={(e) => setProjRole(e.target.value)} placeholder="Your role (e.g. Solo Builder, Frontend Lead)" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                <input value={projContribution} onChange={(e) => setProjContribution(e.target.value)} placeholder="Key personal contribution / outcome" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                <div className="space-y-1">
                  <input
                    value={projLiveUrl}
                    onChange={(e) => {
                      setProjLiveUrl(e.target.value);
                      if (projUrlError) setProjUrlError(null);
                    }}
                    placeholder="Live demo or repo URL (https://...)"
                    aria-invalid={Boolean(projUrlError)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]"
                  />
                  {projUrlError && (
                    <p role="alert" className="text-[11px] text-[var(--sa-danger)] font-medium">
                      {projUrlError}
                    </p>
                  )}
                </div>
                <textarea value={projSummary} onChange={(e) => setProjSummary(e.target.value)} rows={2} placeholder="What did you build and what trade-offs did you make?" className="sm:col-span-2 px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]" />
                <button
                  type="button"
                  onClick={() => {
                    if (!projTitle.trim() || !projSummary.trim()) return notify('err', 'Enter project title and summary.');
                    if (!isValidHttpUrl(projLiveUrl)) {
                      setProjUrlError(t.projectUrlInvalid);
                      return notify('err', t.projectUrlInvalid);
                    }
                    setProjUrlError(null);
                    addProjectEvidence({
                      title: projTitle.trim(),
                      summary: projSummary.trim(),
                      skillsUsed: projSkills.split(',').map((s) => s.trim()).filter(Boolean),
                      technologies: projTech.split(',').map((s) => s.trim()).filter(Boolean),
                      projectRole: projRole.trim() || undefined,
                      contribution: projContribution.trim() || undefined,
                      liveUrl: projLiveUrl.trim() || undefined,
                    });
                    setProjTitle(''); setProjSummary(''); setProjSkills(''); setProjTech(''); setProjRole(''); setProjContribution(''); setProjLiveUrl('');
                    notify('ok', 'Project evidence submitted as pending review and logged to WorkDNA.');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-[var(--sa-accent)] text-white cursor-pointer sm:w-fit"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project Evidence</span>
                </button>
              </div>
            </div>

            {/* Experience */}
            <div className="sa-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Experience</h2>
              {profile.experience.map((ex) => (
                <div key={ex.id} className="rounded-xl border border-[var(--sa-border)] p-4 text-xs">
                  <div className="font-semibold text-[var(--sa-text)]">{ex.roleTitle} · {ex.organization} ({ex.duration})</div>
                  <p className="mt-1 text-[var(--sa-text-secondary)]">{ex.highlights}</p>
                </div>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <input value={expRole} onChange={(e) => setExpRole(e.target.value)} placeholder="Role title" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <input value={expOrg} onChange={(e) => setExpOrg(e.target.value)} placeholder="Organization" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <input value={expDuration} onChange={(e) => setExpDuration(e.target.value)} placeholder="Duration (e.g. 3 months)" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <input value={expHighlights} onChange={(e) => setExpHighlights(e.target.value)} placeholder="Key contribution" className="sm:col-span-2 px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <button
                  type="button"
                  onClick={() => {
                    if (!expRole.trim() || !expOrg.trim()) return;
                    addExperienceItem({ roleTitle: expRole.trim(), organization: expOrg.trim(), duration: expDuration.trim() || 'Demo', highlights: expHighlights.trim() });
                    setExpRole(''); setExpOrg(''); setExpDuration(''); setExpHighlights('');
                    notify('ok', 'Experience saved.');
                  }}
                  className="px-4 py-2 rounded-xl font-semibold bg-[var(--sa-surface-muted)] text-[var(--sa-accent)] hover:bg-[var(--sa-accent-soft)] cursor-pointer"
                >
                  Save Experience
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================= 4. ASSESSMENTS ========================= */}
        {tab === 'assessments' && (
          <div className="space-y-6">
            <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">{t.tabAssessments}</h1>
            <div className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] px-4 py-3 text-xs space-y-0.5">
              <div className="font-semibold text-[var(--sa-text)]">{t.assessmentInstructionsTitle}</div>
              <p className="text-[var(--sa-text-secondary)]">{t.assessmentInstructionsBody}</p>
              <p className="text-[11px] text-[var(--sa-text-muted)]">{t.assessmentTimerNote}</p>
            </div>

            {/* Custom Assessment Generator */}
            <div className="sa-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Generate Custom Practice Assessment</h2>
                  <p className="text-xs text-[var(--sa-text-secondary)]">Builds a tailored exam for {targetRole.title} from approved bank + deterministic templates.</p>
                </div>
                <DemoBadge label="Demo Question Engine" tone="info" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <select value={customDifficulty} onChange={(e) => setCustomDifficulty(e.target.value as DifficultyLevel)} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </select>
                <select value={customCount} onChange={(e) => setCustomCount(Number(e.target.value))} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  <option value={3}>3 Questions</option>
                  <option value={4}>4 Questions</option>
                  <option value={6}>6 Questions</option>
                </select>
                <select value={customMinutes} onChange={(e) => setCustomMinutes(Number(e.target.value))} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  <option value={15}>15 min</option>
                  <option value={20}>20 min</option>
                  <option value={30}>30 min</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const created = createQuickCustomAssessment({
                      roleId: profile.targetRoleId,
                      levelId: profile.targetLevelId,
                      difficulty: customDifficulty,
                      questionCount: customCount,
                      durationMinutes: customMinutes,
                    });
                    launchAssessment(created);
                  }}
                  className="sa-cta-glow px-4 py-2 rounded-xl font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
                >
                  Generate & Start
                </button>
              </div>
            </div>

            {/* Available Published Assessments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.assessments.filter((a) => a.status === 'approved').map((asm) => (
                <div key={asm.id} className="sa-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <DemoBadge label={asm.kind === 'company' ? 'Company Screen' : asm.kind === 'practice' ? 'Practice' : 'Certification Track'} tone={asm.kind === 'company' ? 'warning' : 'info'} />
                      {asm.mode === 'adaptive' && <DemoBadge label="Adaptive" tone="info" />}
                      {asm.randomizeOrder && <DemoBadge label="Shuffled" tone="neutral" />}
                      <span className="capitalize text-[var(--sa-text-muted)]">{asm.difficulty} · v{asm.version ?? 1}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-[var(--sa-text)]">{asm.title}</h3>
                    <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                      {getRoleLabel(asm.roleId)} · {asm.questionIds.length} tasks · {asm.durationMinutes} min · Pass {asm.passingScorePercent}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => launchAssessment(asm)}
                    className="w-full py-2.5 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer"
                  >
                    Start / Retest Assessment
                  </button>
                </div>
              ))}
            </div>

            {/* Detailed Evaluation Result + WorkDNA + Appeal + Certificate */}
            {selectedSubmission && (
              <div className="sa-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--sa-border)]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-[var(--sa-text)]">
                        Result: {selectedSubmission.assessmentTitle}
                      </h2>
                      <AuthenticityBadge status={selectedSubmission.authenticityStatus} />
                    </div>
                    <p className="mt-1 text-xs text-[var(--sa-text-muted)]">
                      Attempt #{selectedSubmission.attemptNumber} · Submitted {new Date(selectedSubmission.submittedAt).toLocaleString()} · Original Score: {selectedSubmission.originalScorePercent}%
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tabular text-3xl font-bold text-[var(--sa-accent)]">
                      {selectedSubmission.scorePercent}%
                    </div>
                    <div className={`text-xs font-semibold ${selectedSubmission.passed ? 'text-[var(--sa-success)]' : 'text-[var(--sa-danger)]'}`}>
                      {selectedSubmission.passed ? 'Passed Threshold' : `Below ${selectedSubmission.passingScorePercent}% Threshold`}
                    </div>
                  </div>
                </div>

                {/* Action Row: Certificate & Appeal */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const res = issueCertificateIfEligible(selectedSubmission.id);
                      if (res.ok) {
                        notify('ok', `Issued non-official demo certificate: ${res.certificate?.credentialId}`);
                        setTab('passport');
                      } else {
                        notify('err', res.reason ?? 'Not eligible for certificate.');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-success)] text-white cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Issue Demo Certificate (if eligible)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('defense')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)] cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Complete Skill Defense</span>
                  </button>
                </div>

                {/* Skill Breakdown + FairScore */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--sa-text-muted)]">Skill-wise Breakdown</h3>
                    <HorizontalBarList
                      items={selectedSubmission.skillBreakdown.map((s) => ({
                        label: s.skill,
                        value: s.scorePercent,
                        sublabel: `${s.earnedMarks}/${s.maxMarks} marks`,
                        tone: s.scorePercent >= 70 ? 'success' : s.scorePercent >= 50 ? 'warning' : 'danger',
                      }))}
                    />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--sa-text-muted)]">FairScore Weighted Rubric</h3>
                    <HorizontalBarList
                      items={selectedSubmission.fairScore.criterionScores.map((c) => ({
                        label: c.label,
                        value: c.scorePercent,
                        sublabel: `Weight ${c.weightPercent}%`,
                        tone: 'accent',
                      }))}
                    />
                  </div>
                </div>

                {/* WorkDNA Notes & Appeal */}
                <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-4 space-y-2 text-xs">
                  <div className="font-semibold text-[var(--sa-text)]">WorkDNA Authenticity Notes (Rule-based — NOT AI text detection)</div>
                  {selectedSubmission.authenticityNotes.map((n, i) => (
                    <p key={i} className="text-[var(--sa-text-secondary)]">• {n}</p>
                  ))}
                  {selectedSubmission.reviewerNotes && (
                    <p className="text-[var(--sa-accent)] font-medium">Reviewer note: {selectedSubmission.reviewerNotes}</p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <input
                      value={appealDraft}
                      onChange={(e) => setAppealDraft(e.target.value)}
                      placeholder="Request human review or appeal this evaluation..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!appealDraft.trim()) return;
                        submitAppeal(selectedSubmission.id, appealDraft);
                        setAppealDraft('');
                        notify('ok', 'Appeal submitted to Reviewer Workspace.');
                      }}
                      className="px-3 py-1.5 rounded-lg font-semibold bg-[var(--sa-surface-muted)] text-[var(--sa-text)] border border-[var(--sa-border-strong)] cursor-pointer"
                    >
                      Submit Appeal
                    </button>
                  </div>
                </div>

                {selectedSubmission.assessmentSnapshot && (
                  <div className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] px-3.5 py-2.5 text-[11px] text-[var(--sa-text-secondary)] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>Snapshot:</strong> v{selectedSubmission.assessmentSnapshot.version} · {selectedSubmission.assessmentSnapshot.mode} · {selectedSubmission.assessmentSnapshot.rubricName} — {selectedSubmission.assessmentSnapshot.comparabilityNote}
                    </span>
                    {selectedSubmission.assessmentSnapshot.difficultyTrace && selectedSubmission.assessmentSnapshot.difficultyTrace.length > 0 && (
                      <span className="font-mono-tabular uppercase font-semibold text-[var(--sa-accent)]">
                        {selectedSubmission.assessmentSnapshot.difficultyTrace.join(' → ')}
                      </span>
                    )}
                  </div>
                )}

                {/* Per-question rationales */}
                <div className="space-y-2 pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--sa-text-muted)]">Question-by-Question Evaluation</h3>
                  {selectedSubmission.evaluations.map((ev, i) => {
                    const qObj = db.questions.find((q) => q.id === ev.questionId);
                    return (
                      <div key={ev.questionId} className="rounded-xl border border-[var(--sa-border)] p-3 text-xs flex flex-wrap justify-between gap-2">
                        <div className="space-y-0.5 max-w-2xl">
                          <div className="font-semibold text-[var(--sa-text)]">
                            #{i + 1} · {ev.skill} ({ev.type.replace('_', ' ')})
                          </div>
                          <p className="text-[var(--sa-text-secondary)]">{ev.rationale}</p>
                          {qObj?.explanation && (
                            <p className="text-[11px] text-[var(--sa-accent)]"><strong>Explanation:</strong> {qObj.explanation}</p>
                          )}
                        </div>
                        <span className={`font-mono-tabular font-bold ${ev.isCorrect ? 'text-[var(--sa-success)]' : 'text-[var(--sa-danger)]'}`}>
                          {ev.awardedMarks}/{ev.maxMarks}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* History Table */}
            {userSubs.length > 0 && (
              <div className="sa-card rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Submission History</h2>
                <div className="divide-y divide-[var(--sa-border)]">
                  {userSubs.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setLastSubmissionId(s.id)}
                      className="w-full py-3 flex flex-wrap items-center justify-between gap-2 text-left text-xs hover:bg-[var(--sa-surface-subtle)] px-2 rounded-lg cursor-pointer"
                    >
                      <div>
                        <span className="font-semibold text-[var(--sa-text)]">{s.assessmentTitle}</span>
                        <span className="ml-2 text-[var(--sa-text-muted)]">#{s.attemptNumber} · {new Date(s.submittedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <AuthenticityBadge status={s.authenticityStatus} />
                        <span className="font-mono-tabular font-bold text-[var(--sa-accent)]">{s.scorePercent}%</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================= 5. CODING LAB ========================= */}
        {tab === 'coding' && <CodingLab />}

        {/* ========================= 6. GAPS & ROADMAP ========================= */}
        {tab === 'roadmap' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Skill Gap Analysis & Learning Roadmap</h1>
                <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                  Calculated deterministically from your target role benchmarks, assessment results, and project evidence.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  generateAndSaveRoadmap(userSubs[0]?.id);
                  notify('ok', 'Learning roadmap recalculated from latest skill gaps.');
                }}
                className="sa-cta-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{myRoadmap ? 'Recalculate Roadmap' : 'Generate Roadmap'}</span>
              </button>
            </div>

            {skillGapReport && (
              <>
                <SkillGraphExplorer
                  roleId={profile.targetRoleId}
                  gapItems={skillGapReport.items}
                  onOpenRoadmap={(sk) => {
                    if (!myRoadmap) generateAndSaveRoadmap(userSubs[0]?.id);
                    notify('ok', `Focused roadmap for ${sk}. Scroll below to review practice tasks.`);
                    window.scrollTo({ top: 900, behavior: 'smooth' });
                  }}
                  onOpenAssessments={(sk) => {
                    setTab('assessments');
                    notify('ok', `Select an assessment covering ${sk} to add verified evidence.`);
                  }}
                />
                <div className="sa-card rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[var(--sa-text)]">
                      Gap Breakdown · Overall Readiness {skillGapReport.overallReadinessPercent}%
                    </h2>
                    <DemoBadge label="Demo Intelligence Engine" tone="info" />
                  </div>
                  <HorizontalBarList
                    items={skillGapReport.items.map((item) => ({
                      label: item.skill,
                      value: item.currentPercent,
                      target: item.requiredPercent,
                      sublabel: `(${item.source.replace('_', ' ')} · Evidence ${item.evidenceCoveragePercent ?? 0}%)`,
                      tone: item.priority === 'critical' ? 'danger' : item.priority === 'moderate' ? 'warning' : 'success',
                    }))}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {skillGapReport.items.map((item) => (
                      <div key={item.skill} className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--sa-text)]">{item.skill}</span>
                          <span className="font-mono-tabular text-[11px] text-[var(--sa-text-muted)]">
                            Proficiency {item.currentPercent}% · Evidence {item.evidenceCoveragePercent ?? 0}%
                          </span>
                        </div>
                        {item.prerequisiteSkills && item.prerequisiteSkills.length > 0 && (
                          <div className="text-[11px] text-[var(--sa-text-muted)]">Prerequisites: {item.prerequisiteSkills.join(', ')}</div>
                        )}
                        {item.priorityReason && (
                          <div className="text-[11px] text-[var(--sa-text-secondary)]">{item.priorityReason}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {myRoadmap ? (
              <div className="sa-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Prioritized Learning Path</h2>
                  <span className="font-mono-tabular text-sm font-bold text-[var(--sa-accent)]">{myRoadmap.progressPercent}% complete</span>
                </div>
                <ProgressBar value={myRoadmap.progressPercent} />
                <div className="space-y-3 pt-2">
                  {myRoadmap.topics.map((topic) => {
                    const topicRes = topic.resourceIds
                      .map((id) => db.resources.find((r) => r.id === id))
                      .filter(Boolean);
                    return (
                      <div key={topic.id} className="rounded-xl border border-[var(--sa-border)] p-4 flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={topic.completed}
                          onChange={() => toggleRoadmapTopic(myRoadmap.id, topic.id)}
                          className="mt-1 w-4 h-4 accent-[var(--sa-accent)] cursor-pointer shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className={`font-semibold ${topic.completed ? 'line-through text-[var(--sa-text-muted)]' : 'text-[var(--sa-text)]'}`}>
                              {topic.order}. {topic.title}
                            </span>
                            <DemoBadge
                              label={topic.priority === 'critical' ? `Critical (-${topic.gapPercent}%)` : topic.priority === 'moderate' ? `Moderate (-${topic.gapPercent}%)` : 'On Track'}
                              tone={topic.priority === 'critical' ? 'danger' : topic.priority === 'moderate' ? 'warning' : 'success'}
                            />
                          </div>
                          <p className="text-[var(--sa-text-secondary)]"><strong>Practice:</strong> {topic.practiceTask}</p>
                          <p className="text-[var(--sa-text-muted)]"><strong>Done when:</strong> {topic.completionCondition} · ~{topic.estimatedMinutes} min</p>
                          {topicRes.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {topicRes.map((res) =>
                                res ? (
                                  <span key={res.id} className="px-2 py-0.5 rounded bg-[var(--sa-surface-muted)] text-[11px] text-[var(--sa-accent)]">
                                    {res.title}
                                  </span>
                                ) : null,
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="sa-card rounded-2xl p-8 text-center text-xs text-[var(--sa-text-secondary)]">
                Click <strong>Generate Roadmap</strong> above to build a prioritized learning plan from your Skill Gap Analysis.
              </div>
            )}

            {/* Offline Local Learning Notes */}
            <div className="sa-card rounded-2xl p-6 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--sa-text)]">{t.learningNotesTitle}</h2>
                  <p className="text-[var(--sa-text-muted)]">{t.learningNotesHint}</p>
                </div>
                {notesSavedNotice && <DemoBadge label={t.notesSavedLocally} tone="success" />}
              </div>
              <textarea
                rows={4}
                value={currentLearningNote}
                onChange={(e) => handleSaveNote(e.target.value)}
                placeholder={`Write takeaways, links, or tricky concepts while studying ${targetRole.title}...`}
                aria-label={t.learningNotesTitle}
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface-subtle)] text-[var(--sa-text)]"
              />
            </div>
          </div>
        )}

        {/* ========================= 7. SKILL DEFENSE ========================= */}
        {tab === 'defense' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Interactive Skill Defense</h1>
                <p className="text-xs text-[var(--sa-text-secondary)] mt-1">
                  Task-specific follow-up prompts based on your submitted work. Transparent keyword rubric evaluation — NOT a live LLM interview.
                </p>
              </div>
              <DemoBadge label="Simulated Follow-Up Rubric" tone="warning" />
            </div>

            {!selectedSubmission ? (
              <div className="sa-card rounded-2xl p-8 text-center text-xs text-[var(--sa-text-secondary)]">
                Complete at least one assessment first to unlock tailored follow-up defense questions.
              </div>
            ) : (
              <div className="sa-card rounded-2xl p-6 space-y-4">
                <div className="text-xs text-[var(--sa-text-muted)]">
                  Defending submission: <strong className="text-[var(--sa-text)]">{selectedSubmission.assessmentTitle}</strong> ({selectedSubmission.scorePercent}%)
                </div>
                {defenseQuestions.map((dq) => (
                  <label key={dq.id} className="block space-y-1.5 text-xs">
                    <div className="font-semibold text-[var(--sa-text)]">[{dq.skill}] {dq.prompt}</div>
                    <div className="text-[11px] text-[var(--sa-text-muted)]">Rubric hint: {dq.rubricHint}</div>
                    <textarea
                      rows={3}
                      value={defenseAnswers[dq.id] ?? ''}
                      onChange={(e) => setDefenseAnswers((prev) => ({ ...prev, [dq.id]: e.target.value }))}
                      placeholder="Explain your approach, complexity, or edge-case reasoning in your own words..."
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface-subtle)] text-[var(--sa-text)]"
                    />
                  </label>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    submitSkillDefense(selectedSubmission.id, defenseAnswers);
                    setDefenseAnswers({});
                    notify('ok', 'Skill Defense saved to your WorkDNA timeline with provisional rubric feedback.');
                  }}
                  className="sa-cta-glow px-5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
                >
                  Submit Defense Responses
                </button>
              </div>
            )}

            {db.skillDefenseAttempts.filter((d) => d.userId === currentUser.id).map((att) => (
              <div key={att.id} className="sa-card rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--sa-text)]">Completed Defense · {new Date(att.submittedAt).toLocaleString()}</span>
                  <span className="font-mono-tabular font-bold text-[var(--sa-accent)]">Provisional Avg {att.averageScore}%</span>
                </div>
                {att.answers.map((a) => (
                  <div key={a.questionId} className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-medium text-[var(--sa-text)]">{a.prompt}</div>
                      {a.category && <DemoBadge label={a.category.replace('_', ' ')} tone="neutral" />}
                    </div>
                    <div className="text-[var(--sa-text-secondary)]">{a.feedback} ({a.provisionalScore}%)</div>
                    {a.criterionBreakdown && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                        <div className="rounded-lg border border-[var(--sa-border)] bg-[var(--sa-surface)] px-2.5 py-1.5">
                          <div className="text-[var(--sa-text-muted)]">Conceptual</div>
                          <div className="font-mono-tabular font-bold text-[var(--sa-text)]">{a.criterionBreakdown.conceptualUnderstanding}%</div>
                        </div>
                        <div className="rounded-lg border border-[var(--sa-border)] bg-[var(--sa-surface)] px-2.5 py-1.5">
                          <div className="text-[var(--sa-text-muted)]">Logical</div>
                          <div className="font-mono-tabular font-bold text-[var(--sa-text)]">{a.criterionBreakdown.logicalConsistency}%</div>
                        </div>
                        <div className="rounded-lg border border-[var(--sa-border)] bg-[var(--sa-surface)] px-2.5 py-1.5">
                          <div className="text-[var(--sa-text-muted)]">Technical</div>
                          <div className="font-mono-tabular font-bold text-[var(--sa-text)]">{a.criterionBreakdown.technicalCorrectness}%</div>
                        </div>
                        <div className="rounded-lg border border-[var(--sa-border)] bg-[var(--sa-surface)] px-2.5 py-1.5">
                          <div className="text-[var(--sa-text-muted)]">Trade-offs</div>
                          <div className="font-mono-tabular font-bold text-[var(--sa-text)]">{a.criterionBreakdown.tradeoffs}%</div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* ========================= 8. OPPORTUNITIES ========================= */}
        {tab === 'opportunities' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Matched Opportunities</h1>
                <p className="text-xs text-[var(--sa-text-secondary)] mt-1">
                  Transparent rule-based Job Matching Engine comparing your skills, verified scores, and experience.
                </p>
              </div>
              <DemoBadge label="Sample Job Listings" tone="warning" />
            </div>

            <div className="sa-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <input
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Search title, company..."
                aria-label="Search jobs"
                className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]"
              />
              <select
                value={jobRoleFilter}
                onChange={(e) => setJobRoleFilter(e.target.value)}
                aria-label="Filter by role"
                className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
              >
                <option value="ALL">All Roles</option>
                {ROLE_CATALOGUE_REFERENCE.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
              <input
                value={jobSkillFilter}
                onChange={(e) => setJobSkillFilter(e.target.value)}
                placeholder="Skill (e.g. SQL, React)"
                aria-label="Filter by skill"
                className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]"
              />
              <input
                value={jobLocationFilter}
                onChange={(e) => setJobLocationFilter(e.target.value)}
                placeholder="Location (e.g. Pune, Remote)"
                aria-label="Filter by location"
                className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)]"
              />
              <select
                value={jobModeFilter}
                onChange={(e) => setJobModeFilter(e.target.value as 'ALL' | 'Remote' | 'Hybrid' | 'On-site')}
                aria-label="Filter by work mode"
                className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
              >
                <option value="ALL">All Work Modes</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
              <select
                value={jobMaxExp}
                onChange={(e) => setJobMaxExp(e.target.value as 'ALL' | '0' | '1' | '2')}
                aria-label="Filter by experience"
                className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
              >
                <option value="ALL">Any Experience</option>
                <option value="0">Fresher (0 yrs)</option>
                <option value="1">≤ 1 year</option>
                <option value="2">≤ 2 years</option>
              </select>
              <select
                value={jobSort}
                onChange={(e) => setJobSort(e.target.value as 'match' | 'deadline' | 'newest')}
                aria-label="Sort jobs"
                className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
              >
                <option value="match">Sort: Best Match</option>
                <option value="deadline">Sort: Soonest Deadline</option>
                <option value="newest">Sort: Newest</option>
              </select>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={jobEligibleOnly}
                  onChange={(e) => setJobEligibleOnly(e.target.checked)}
                  className="accent-[var(--sa-accent)]"
                />
                <span>Eligible only</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {jobMatches
                .filter((m) => {
                  if (jobModeFilter !== 'ALL' && m.job.mode !== jobModeFilter) return false;
                  if (jobRoleFilter !== 'ALL' && m.job.roleId !== jobRoleFilter) return false;
                  if (jobEligibleOnly && !m.eligible) return false;
                  if (jobMaxExp !== 'ALL' && m.job.minExperienceYears > Number(jobMaxExp)) return false;
                  const sk = jobSkillFilter.trim().toLowerCase();
                  if (sk && ![...m.job.requiredSkills, ...m.job.niceToHaveSkills].some((s) => s.toLowerCase().includes(sk))) return false;
                  const loc = jobLocationFilter.trim().toLowerCase();
                  if (loc && !`${m.job.location} ${m.job.mode}`.toLowerCase().includes(loc)) return false;
                  const q = jobSearch.trim().toLowerCase();
                  if (!q) return true;
                  return `${m.job.title} ${m.companyName} ${m.job.requiredSkills.join(' ')} ${m.job.location}`.toLowerCase().includes(q);
                })
                .sort((a, b) => {
                  if (jobSort === 'deadline') {
                    const ad = a.job.deadline ? new Date(a.job.deadline).getTime() : Number.MAX_SAFE_INTEGER;
                    const bd = b.job.deadline ? new Date(b.job.deadline).getTime() : Number.MAX_SAFE_INTEGER;
                    return ad - bd;
                  }
                  if (jobSort === 'newest') {
                    return new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime();
                  }
                  return b.matchPercent - a.matchPercent;
                })
                .map((m) => {
                  const existingApp = myApps.find((a) => a.jobId === m.job.id);
                  const saved = profile.savedJobIds.includes(m.job.id);
                  const latestRoleScore =
                    userSubs.find((s) => s.roleId === m.job.roleId)?.scorePercent ?? null;
                  return (
                    <div key={m.job.id} className="sa-card rounded-2xl p-6 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-[var(--sa-text-muted)]">
                            {m.companyName} · {m.job.location} ({m.job.mode}) · {m.job.compensationLabel}
                            {m.job.deadline ? ` · Deadline: ${new Date(m.job.deadline).toLocaleDateString()}` : ''}
                          </div>
                          <h3 className="mt-1 font-display text-lg font-bold text-[var(--sa-text)]">{m.job.title}</h3>
                        </div>
                        <div className="text-right">
                          <div className="font-mono-tabular text-2xl font-bold text-[var(--sa-accent)]">{m.matchPercent}%</div>
                          <div className={`text-[11px] font-semibold ${m.eligible ? 'text-[var(--sa-success)]' : 'text-[var(--sa-warning)]'}`}>
                            {m.eligible ? 'Eligible' : 'Review Eligibility'}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-[var(--sa-text-secondary)]">{m.job.description}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="rounded-xl bg-[var(--sa-success-soft)] px-3 py-2 text-[var(--sa-success)]">
                          <strong>Matched:</strong> {m.matchedSkills.join(', ') || 'None yet'}
                        </div>
                        <div className="rounded-xl bg-[var(--sa-warning-soft)] px-3 py-2 text-[var(--sa-warning)]">
                          <strong>Missing:</strong> {m.missingSkills.join(', ') || 'None!'}
                        </div>
                      </div>
                      <div className="text-[11px] text-[var(--sa-text-muted)] space-y-0.5">
                        {m.recommendationReasons.map((r, i) => <div key={i}>• {r}</div>)}
                        {m.job.sourceUrl && <div>• Sample posting ref: <span className="font-mono-tabular">{m.job.sourceUrl}</span></div>}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--sa-border)]">
                        {existingApp ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent-soft)] text-[var(--sa-accent)] uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Status: {existingApp.status.replace('_', ' ')}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              applyToJob(m.job.id, m.matchPercent, latestRoleScore);
                              notify('ok', `Applied blindly as ${profile.anonymousRef} to ${m.job.title}.`);
                            }}
                            className="sa-cta-glow px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
                          >
                            Apply Blindly ({profile.anonymousRef})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleSavedJob(m.job.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-[var(--sa-border-strong)] text-[var(--sa-text)] cursor-pointer"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>{saved ? 'Saved' : 'Save'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedJobMatch(m)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-surface-muted)] text-[var(--sa-accent)] cursor-pointer"
                        >
                          <span>{t.viewDetails}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ========================= 9. SKILL PASSPORT ========================= */}
        {tab === 'passport' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Skill Passport & Demo Certificates</h1>
                <p className="text-xs text-[var(--sa-text-secondary)] mt-1">
                  Certificates are issued only when passing criteria and review clearance are met. Clearly marked as non-official demo credentials.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <DemoBadge label="Non-Official Demo Credentials" tone="warning" />
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer"
                >
                  {t.publicPreview}
                </button>
              </div>
            </div>

            {myCerts.length === 0 ? (
              <div className="sa-card rounded-2xl p-8 text-center text-xs text-[var(--sa-text-secondary)]">
                No demo certificates earned yet. Pass an assessment (≥ passing threshold) and click <strong>Issue Demo Certificate</strong> inside Assessments.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {myCerts.map((cert) => (
                  <div key={cert.id} className="sa-card rounded-2xl p-6 flex flex-col sm:flex-row justify-between gap-5">
                    <div className="space-y-2">
                      <DemoBadge
                        label={cert.status === 'revoked' ? 'REVOKED (DEMO)' : 'NON-OFFICIAL DEMO CERTIFICATE'}
                        tone={cert.status === 'revoked' ? 'danger' : 'warning'}
                      />
                      <h3 className="font-display text-lg font-bold text-[var(--sa-text)]">{cert.roleTitle} ({cert.levelLabel})</h3>
                      <div className="text-xs text-[var(--sa-text-secondary)]">
                        Awarded to <strong>{cert.candidateDisplayName}</strong> ({cert.anonymousRef})
                      </div>
                      <div className="text-xs text-[var(--sa-text-secondary)]">
                        Assessment: {cert.assessmentTitle} · Score: <strong className="font-mono-tabular text-[var(--sa-success)]">{cert.scorePercent}%</strong>
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[var(--sa-accent)]">ID: {cert.credentialId}</div>
                      <div className="text-[11px] text-[var(--sa-text-muted)]">
                        Issued: {new Date(cert.issuedAt).toLocaleDateString()}
                        {cert.expiresAt ? ` · Valid until: ${new Date(cert.expiresAt).toLocaleDateString()}` : ''}
                      </div>
                      {cert.revocationReason && (
                        <div className="text-[11px] text-[var(--sa-danger)] font-medium">
                          Revocation reason: {cert.revocationReason}
                        </div>
                      )}
                    </div>
                    <QrPreview value={cert.credentialId} size={108} />
                  </div>
                ))}
              </div>
            )}

            {/* Local Credential Verification Preview */}
            <div className="sa-card rounded-2xl p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--sa-text)]">
                <FileSearch className="w-4 h-4 text-[var(--sa-accent)]" />
                <span>Local Credential Verification Preview</span>
              </div>
              <p className="text-xs text-[var(--sa-text-secondary)]">
                Checks only inside this browser’s local demo database (not publicly verifiable production credentials).
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={verifyQuery}
                  onChange={(e) => setVerifyQuery(e.target.value)}
                  placeholder="Enter Credential ID (e.g. SA-DEMO-FE-2026-1042)"
                  className="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] font-mono-tabular text-xs"
                />
              </div>
              {verifyQuery.trim() && (
                <div className={`rounded-xl px-4 py-3 text-xs ${verifiedCertLookup ? 'bg-[var(--sa-success-soft)] text-[var(--sa-success)]' : 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)]'}`}>
                  {verifiedCertLookup
                    ? `Found local demo record: ${verifiedCertLookup.roleTitle} (${verifiedCertLookup.scorePercent}%) · ${verifiedCertLookup.anonymousRef} · Hash ${verifiedCertLookup.verificationHash}`
                    : 'No matching demo credential found in local storage.'}
                </div>
              )}
            </div>

            {/* WorkDNA Event Timeline */}
            <div className="sa-card rounded-2xl p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--sa-text)]">
                <ShieldCheck className="w-4 h-4 text-[var(--sa-accent)]" />
                <span>Recent WorkDNA Activity Timeline</span>
              </div>
              <div className="divide-y divide-[var(--sa-border)] text-xs">
                {myWorkDNA.length === 0 ? (
                  <p className="text-[var(--sa-text-muted)] py-2">No WorkDNA events recorded yet.</p>
                ) : (
                  myWorkDNA.map((e) => (
                    <div key={e.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-mono-tabular font-semibold text-[var(--sa-accent)]">{e.type.replace(/_/g, ' ')}</span>
                        <span className="ml-2 text-[var(--sa-text-secondary)]">{e.detail}</span>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-[var(--sa-text-muted)]">
                        {new Date(e.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Job Details Modal */}
      {selectedJobMatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Job details: ${selectedJobMatch.job.title}`}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="sa-card rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 text-xs">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--sa-border)]">
              <div>
                <div className="text-[11px] text-[var(--sa-text-muted)]">
                  {selectedJobMatch.companyName} · {selectedJobMatch.job.location} ({selectedJobMatch.job.mode})
                </div>
                <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--sa-text)]">
                  {selectedJobMatch.job.title}
                </h3>
                <div className="mt-1 flex flex-wrap gap-2">
                  <DemoBadge label="Sample Job Posting" tone="warning" />
                  <DemoBadge label={`${selectedJobMatch.matchPercent}% Match`} tone={selectedJobMatch.eligible ? 'success' : 'info'} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobMatch(null)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sa-border-strong)] cursor-pointer"
              >
                {t.close}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-2.5">
                <div className="text-[10px] text-[var(--sa-text-muted)]">Min Score</div>
                <div className="font-mono-tabular font-bold text-[var(--sa-text)]">{selectedJobMatch.job.minScorePercent}%</div>
              </div>
              <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-2.5">
                <div className="text-[10px] text-[var(--sa-text-muted)]">Experience</div>
                <div className="font-mono-tabular font-bold text-[var(--sa-text)]">≥ {selectedJobMatch.job.minExperienceYears} yrs</div>
              </div>
              <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-2.5">
                <div className="text-[10px] text-[var(--sa-text-muted)]">Compensation</div>
                <div className="font-semibold text-[var(--sa-text)]">{selectedJobMatch.job.compensationLabel}</div>
              </div>
              <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-2.5">
                <div className="text-[10px] text-[var(--sa-text-muted)]">Deadline</div>
                <div className="font-semibold text-[var(--sa-text)]">
                  {selectedJobMatch.job.deadline ? new Date(selectedJobMatch.job.deadline).toLocaleDateString() : 'Open'}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-bold text-[var(--sa-text)]">Role Overview & Responsibilities</h4>
              <p className="text-[var(--sa-text-secondary)] leading-relaxed">{selectedJobMatch.job.description}</p>
              <p className="text-[var(--sa-text-muted)]">{selectedJobMatch.job.eligibilitySummary}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-3 space-y-1">
                <div className="font-semibold text-[var(--sa-text)]">Required Skills</div>
                <div className="text-[var(--sa-text-secondary)]">{selectedJobMatch.job.requiredSkills.join(', ')}</div>
              </div>
              <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-3 space-y-1">
                <div className="font-semibold text-[var(--sa-text)]">Preferred Skills</div>
                <div className="text-[var(--sa-text-secondary)]">
                  {selectedJobMatch.job.niceToHaveSkills.length > 0 ? selectedJobMatch.job.niceToHaveSkills.join(', ') : 'None specified'}
                </div>
              </div>
            </div>

            {selectedJobMatch.missingSkills.length > 0 && (
              <div className="rounded-xl bg-[var(--sa-warning-soft)] border border-[var(--sa-warning)]/30 p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[var(--sa-warning)]">
                  <strong>Missing skills:</strong> {selectedJobMatch.missingSkills.join(', ')}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const missing = selectedJobMatch.missingSkills[0];
                    setSelectedJobMatch(null);
                    setTab('roadmap');
                    notify('ok', `Opened Gaps & Roadmap to strengthen ${missing}.`);
                  }}
                  className="px-3 py-1.5 rounded-lg font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
                >
                  Study Missing Skills
                </button>
              </div>
            )}

            {selectedJobMatch.job.sourceUrl && (
              <p className="text-[11px] text-[var(--sa-text-muted)]">
                Source / Reference: <span className="font-mono-tabular">{selectedJobMatch.job.sourceUrl}</span> (Demo listing)
              </p>
            )}
          </div>
        </div>
      )}

      {/* Public Skill Passport Preview Modal with User Visibility Controls */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.publicPreview}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="sa-card rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-5 text-xs">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--sa-border)]">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--sa-text)]">{t.publicPreview}</h3>
                <p className="text-[var(--sa-text-muted)]">
                  Control which demo fields appear externally. Education and city stay hidden by default.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sa-border-strong)] cursor-pointer"
              >
                {t.close}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-3">
              {([
                ['showHeadline', 'Role & Headline'],
                ['showSkills', 'Skills & Proof Tiers'],
                ['showProjects', 'Project Proof'],
                ['showCertificates', 'Demo Certificates'],
                ['showTimeline', 'WorkDNA Activity'],
                ['showEducation', 'College / Degree'],
                ['showLocation', 'City / State'],
              ] as const).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={visibility[key]}
                    onChange={(e) => setVisibility((v) => ({ ...v, [key]: e.target.checked }))}
                    className="accent-[var(--sa-accent)]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono-tabular text-sm font-bold text-[var(--sa-accent)]">{profile.anonymousRef}</div>
                  {visibility.showHeadline && (
                    <div className="text-sm font-semibold text-[var(--sa-text)]">{targetRole.title} · {profile.resumeHeadline || 'Skill-first Graduate'}</div>
                  )}
                  {(visibility.showEducation || visibility.showLocation) && (
                    <div className="text-[11px] text-[var(--sa-text-muted)] mt-0.5">
                      {visibility.showEducation ? `${profile.degree ? `${profile.degree} · ` : ''}${profile.collegeName}` : ''}
                      {visibility.showEducation && visibility.showLocation ? ' · ' : ''}
                      {visibility.showLocation ? `${profile.city}, ${profile.state}` : ''}
                    </div>
                  )}
                </div>
                <DemoBadge label="Local Preview Only" tone="info" />
              </div>

              {visibility.showSkills && (
                <div className="space-y-1.5">
                  <div className="font-bold text-[var(--sa-text)]">Skills by Proof Tier</div>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((sk) => {
                      const tier = getSkillProofTier(sk);
                      return (
                        <span key={sk} className="px-2.5 py-1 rounded-lg bg-[var(--sa-surface-muted)] text-[11px]">
                          <strong>{sk}</strong> · <span className="text-[var(--sa-text-muted)]">{tier.label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {visibility.showProjects && profile.projects.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-bold text-[var(--sa-text)]">Project Evidence ({profile.projects.length})</div>
                  {profile.projects.map((p) => (
                    <div key={p.id} className="rounded-lg border border-[var(--sa-border)] p-2.5">
                      <div className="font-semibold text-[var(--sa-text)]">{p.title}</div>
                      <p className="text-[var(--sa-text-secondary)]">{p.summary}</p>
                    </div>
                  ))}
                </div>
              )}

              {visibility.showCertificates && myCerts.length > 0 && (
                <div className="space-y-1">
                  <div className="font-bold text-[var(--sa-text)]">Demo Certificates</div>
                  {myCerts.map((c) => (
                    <div key={c.id} className="font-mono-tabular text-[11px] text-[var(--sa-text-secondary)]">
                      {c.credentialId} · {c.roleTitle} ({c.scorePercent}%) [{c.status === 'revoked' ? 'REVOKED' : 'DEMO'}]
                    </div>
                  ))}
                </div>
              )}

              {visibility.showTimeline && myWorkDNA.length > 0 && (
                <div className="space-y-1">
                  <div className="font-bold text-[var(--sa-text)]">WorkDNA Summary</div>
                  <div className="text-[var(--sa-text-secondary)]">{myWorkDNA.length} recorded local activity event(s).</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
