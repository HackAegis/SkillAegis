import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Database,
  Eye,
  EyeOff,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { ROLE_CATALOGUE_REFERENCE } from '../../config/catalog';
import { getLevelLabel, getRoleLabel, useDemo } from '../../context/DemoContext';
import { usePreferences } from '../../context/PreferencesContext';
import { computeBiasAnalytics, findDuplicateQuestions } from '../../services/intelligenceEngine';
import type { DifficultyLevel } from '../../types/domain';
import type { DemoApplication, DemoJob, DemoQuestion, DemoQuestionType } from '../../types/demo';
import { AuthenticityBadge, DemoBadge } from '../common/DemoBadge';
import { HorizontalBarList } from '../common/SimpleCharts';
import {
  WORKSPACE_THEMES,
  WorkspaceAmbientBg,
  WorkspaceHeroBanner,
  WorkspaceMetricCard,
  WorkspaceSidebarHeader,
} from '../common/WorkspaceShell';
import { KeycapButton } from '../ui/KeycapButton';

type EmpTab =
  | 'dashboard'
  | 'jobs'
  | 'assessments'
  | 'questions'
  | 'candidates'
  | 'shortlists'
  | 'reports'
  | 'settings';

const EMP_NAV: Array<{ id: EmpTab; label: string; Icon: React.ElementType }> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs', Icon: Briefcase },
  { id: 'assessments', label: 'Assessments', Icon: ClipboardList },
  { id: 'questions', label: 'Question Bank', Icon: Database },
  { id: 'candidates', label: 'Candidates', Icon: Users },
  { id: 'shortlists', label: 'Shortlists', Icon: CheckCircle2 },
  { id: 'reports', label: 'Reports', Icon: BarChart3 },
  { id: 'settings', label: 'Company Settings', Icon: Settings },
];

export function EmployerWorkspace() {
  const {
    db,
    currentUser,
    saveJob,
    deleteJob,
    saveQuestion,
    setQuestionApproval,
    generateQuestionsToBank,
    saveAssessment,
    updateApplicationStatus,
    revealCandidateIdentity,
    updateCompany,
  } = useDemo();
  const { t } = usePreferences();

  const [tab, setTab] = useState<EmpTab>('dashboard');
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const companyId = currentUser?.companyId ?? db.companies[0]?.id ?? 'comp-sahyadri';
  const company = db.companies.find((c) => c.id === companyId) ?? db.companies[0];

  // Job form
  const [jobTitle, setJobTitle] = useState('');
  const [jobRoleId, setJobRoleId] = useState('role-frontend');
  const [jobLocation, setJobLocation] = useState('Pune / Remote');
  const [jobSkills, setJobSkills] = useState('React, JavaScript / TypeScript, HTML & CSS');
  const [jobMinScore, setJobMinScore] = useState(65);
  const [jobDesc, setJobDesc] = useState('');

  // Question Bank state
  const [qSearch, setQSearch] = useState('');
  const [qRoleFilter, setQRoleFilter] = useState('ALL');
  const [qTypeFilter, setQTypeFilter] = useState('ALL');
  const [qSort, setQSort] = useState<'newest' | 'marks'>('newest');
  const [genSkill, setGenSkill] = useState('React');
  const [genSubtopic, setGenSubtopic] = useState('State Management');
  const [genType, setGenType] = useState<DemoQuestionType>('mcq');
  const [genDiff, setGenDiff] = useState<DifficultyLevel>('medium');
  const [genCount, setGenCount] = useState(2);
  const [genSeed, setGenSeed] = useState(101);
  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQSkill, setNewQSkill] = useState('React');
  const [newQType, setNewQType] = useState<DemoQuestionType>('mcq');
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  // Assessment builder state
  const [asmTitle, setAsmTitle] = useState('');
  const [asmRoleId, setAsmRoleId] = useState('role-frontend');
  const [asmDuration, setAsmDuration] = useState(30);
  const [asmPass, setAsmPass] = useState(65);
  const [asmMode, setAsmMode] = useState<'standard' | 'adaptive'>('standard');
  const [asmRandomize, setAsmRandomize] = useState(true);
  const [asmRubricId, setAsmRubricId] = useState(db.rubrics[0]?.id ?? '');
  const [asmSelectedQIds, setAsmSelectedQIds] = useState<string[]>(['q-fe-1', 'q-fe-2']);

  // Candidate Blind vs Resume, Side-by-Side Comparison, Evidence Card & Reveal modal
  const [compareMode, setCompareMode] = useState<'blind' | 'matrix' | 'counterfactual'>('blind');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [evidenceAppId, setEvidenceAppId] = useState<string | null>(null);
  const [revealTargetId, setRevealTargetId] = useState<string | null>(null);
  const [revealReason, setRevealReason] = useState('Candidate shortlisted for live technical interview');

  const bannerTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const notify = (kind: 'ok' | 'err', text: string) => {
    setBanner({ kind, text });
    if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(
      () => setBanner((b) => (b?.text === text ? null : b)),
      4500,
    );
  };

  const myJobs = db.jobs.filter((j) => j.companyId === (company?.id ?? companyId));
  // Demo workspace shows all seeded applications across partner companies so reviewers can inspect end-to-end FH-4 pipelines
  const myApps = db.applications;
  const shortlistedApps = myApps.filter((a) => a.status === 'shortlisted' || a.status === 'interview');
  const analytics = useMemo(() => computeBiasAnalytics(db.submissions, db.profiles), [db.submissions, db.profiles]);
  const duplicateMatches = useMemo(
    () => (newQPrompt.trim().length >= 12 ? findDuplicateQuestions(newQPrompt, db.questions, 0.6) : []),
    [db.questions, newQPrompt],
  );
  const evidenceApp: DemoApplication | undefined = evidenceAppId ? myApps.find((a) => a.id === evidenceAppId) : undefined;

  const filteredQuestions = useMemo(() => {
    const q = qSearch.trim().toLowerCase();
    return [...db.questions]
      .filter((item) => {
        if (qRoleFilter !== 'ALL' && item.roleId !== qRoleFilter) return false;
        if (qTypeFilter !== 'ALL' && item.type !== qTypeFilter) return false;
        if (q && !`${item.prompt} ${item.skill} ${item.subtopic}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) =>
        qSort === 'marks' ? b.marks - a.marks : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [db.questions, qRoleFilter, qSearch, qSort, qTypeFilter]);

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setCsvFeedback('CSV must include a header row and at least one data row (skill,type,difficulty,marks,prompt).');
        return;
      }
      let added = 0;
      let skipped = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        if (cols.length < 5 || !cols[0] || !cols[4]) {
          skipped++;
          continue;
        }
        const [skill, typeRaw, diffRaw, marksRaw, prompt] = cols;
        const allowedTypes: DemoQuestionType[] = ['mcq', 'multi_select', 'true_false', 'short_answer', 'coding', 'sql', 'debugging', 'scenario'];
        const qType = allowedTypes.includes(typeRaw as DemoQuestionType) ? (typeRaw as DemoQuestionType) : 'short_answer';
        const diff: DifficultyLevel =
          diffRaw === 'easy' || diffRaw === 'hard' || diffRaw === 'expert' ? diffRaw : 'medium';
        saveQuestion({
          roleId: 'role-frontend',
          skill,
          subtopic: 'CSV Imported',
          difficulty: diff,
          type: qType,
          prompt,
          keywords: skill.toLowerCase().split(/\s+/).filter(Boolean),
          marks: Math.max(5, Number(marksRaw) || 10),
          expectedMinutes: 3,
          source: 'employer_uploaded',
          approvalStatus: 'draft',
        });
        added++;
      }
      setCsvFeedback(`Imported ${added} question(s) as drafts (${skipped} invalid row(s) skipped).`);
    } catch {
      setCsvFeedback('Failed to read CSV file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="relative">
      <WorkspaceAmbientBg role="employer" />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 pb-16">
      <aside className="hidden lg:block">
        <div className="sa-card-pattern rounded-2xl p-3.5 space-y-1">
          <WorkspaceSidebarHeader
            role="employer"
            title={company?.name ?? 'Employer Team'}
            subtitle={`${company?.verificationStatus ?? 'verified'} (Demo)`}
          />
          {EMP_NAV.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium border cursor-pointer transition-all ${
                tab === id
                  ? `${WORKSPACE_THEMES.employer.activeNavBg} font-semibold shadow-sm`
                  : 'border-transparent text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-muted)] hover:text-[var(--sa-text)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </aside>

      <div className="space-y-5 min-w-0">
        <div className="lg:hidden flex gap-1.5 overflow-x-auto pb-1">
          {EMP_NAV.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id ? 'bg-[var(--sa-accent)] text-white' : 'bg-[var(--sa-surface)] border border-[var(--sa-border)] text-[var(--sa-text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {banner && (
          <div className={`rounded-xl px-4 py-2.5 text-xs font-medium ${banner.kind === 'ok' ? 'bg-[var(--sa-success-soft)] text-[var(--sa-success)]' : 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)]'}`}>
            {banner.text}
          </div>
        )}

        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <div className="space-y-5">
            <WorkspaceHeroBanner
              role="employer"
              eyebrow={`Hiring Team · ${company?.name ?? 'Partner'}`}
              title="Employer Hiring Workspace"
              subtitle="Publish skill-first roles, configure approved question pools, and evaluate candidates through blind evidence cards."
              ribbonLabel="Premium"
              badges={<DemoBadge label="Blind Hiring Demo Mode" tone="info" />}
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <WorkspaceMetricCard index={0} label="Demo Jobs" value={db.jobs.length} subtext="Published & draft roles" accentColor="#A05CFF" />
              <WorkspaceMetricCard index={1} label="Assessments" value={db.assessments.length} subtext="Active skill tests" accentColor="#4F7CFF" />
              <WorkspaceMetricCard index={2} label="Question Bank" value={db.questions.length} subtext="Ready for pools" accentColor="#FB3B66" />
              <WorkspaceMetricCard index={3} label="Shortlisted" value={shortlistedApps.length} subtext="Blind shortlist ready" accentColor="#10B981" />
            </div>
            <div
              style={{ '--sa-card-glow': 'rgba(160, 92, 255, 0.2)' } as React.CSSProperties}
              className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-6 space-y-3 text-xs text-[var(--sa-text-secondary)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, transparent, #A05CFF, transparent)' }}
              />
              <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Privacy & Blind Evaluation Notice</h2>
              <p className="leading-relaxed">
                Candidate names, colleges, CGPA, and contact details are hidden during initial review. In this local demonstration, identity hiding is enforced in the UI layer; true production privacy requires backend server authorization.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <KeycapButton variant="primary" size="sm" onClick={() => setTab('candidates')}>
                  <span>Review Blind Candidates</span>
                </KeycapButton>
                <KeycapButton variant="secondary" size="sm" onClick={() => setTab('questions')}>
                  <span>Open Question Bank & Generator</span>
                </KeycapButton>
              </div>
            </div>
          </div>
        )}

        {/* JOBS */}
        {tab === 'jobs' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Job Management (Sample Listings)</h1>
            <div className="sa-card rounded-2xl p-6 space-y-3 text-xs">
              <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Create Demo Job Posting</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job title (e.g. Junior React Engineer)" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <select value={jobRoleId} onChange={(e) => setJobRoleId(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  {ROLE_CATALOGUE_REFERENCE.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                </select>
                <input value={jobLocation} onChange={(e) => setJobLocation(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <input value={jobSkills} onChange={(e) => setJobSkills(e.target.value)} placeholder="Required skills (comma-separated)" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <input type="number" min={30} max={95} value={jobMinScore} onChange={(e) => setJobMinScore(Number(e.target.value))} placeholder="Min score %" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <input value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} placeholder="Short role description" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!jobTitle.trim()) return notify('err', 'Enter a job title.');
                  const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === jobRoleId) ?? ROLE_CATALOGUE_REFERENCE[0];
                  const safeMinScore = Math.min(95, Math.max(30, Number.isFinite(jobMinScore) ? Math.round(jobMinScore) : 65));
                  saveJob({
                    companyId: company?.id ?? companyId,
                    title: jobTitle.trim(),
                    roleId: jobRoleId,
                    levelId: role.levels[0]?.id ?? 'lvl-1',
                    location: jobLocation.trim() || 'Remote',
                    mode: 'Remote',
                    compensationLabel: '₹6L – ₹9L (Sample)',
                    requiredSkills: jobSkills.split(',').map((s) => s.trim()).filter(Boolean),
                    niceToHaveSkills: [],
                    minExperienceYears: 0,
                    minScorePercent: safeMinScore,
                    eligibilitySummary: `Blind shortlist threshold ≥${safeMinScore}%.`,
                    description: jobDesc.trim() || 'Skill-first role evaluating verified practical capability.',
                    status: 'published',
                    isSampleListing: true,
                  });
                  setJobTitle(''); setJobDesc('');
                  notify('ok', 'Published sample job — immediately visible in Candidate Opportunities!');
                }}
                className="sa-cta-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Demo Job</span>
              </button>
            </div>

            <div className="space-y-3">
              {db.jobs.map((job) => (
                <div key={job.id} className="sa-card rounded-2xl p-5 flex flex-wrap items-start justify-between gap-3 text-xs">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-bold text-[var(--sa-text)]">{job.title}</span>
                      <DemoBadge label={job.status.toUpperCase()} tone={job.status === 'published' ? 'success' : 'warning'} />
                    </div>
                    <div className="text-[var(--sa-text-muted)]">{job.location} · Min score {job.minScorePercent}% · {job.requiredSkills.join(', ')}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus: DemoJob['status'] = job.status === 'published' ? 'draft' : 'published';
                        saveJob({ ...job, status: nextStatus });
                        notify('ok', `Job set to ${nextStatus}.`);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[var(--sa-border-strong)] font-medium cursor-pointer"
                    >
                      {job.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button type="button" onClick={() => deleteJob(job.id)} className="p-1.5 rounded-lg text-[var(--sa-danger)] hover:bg-[var(--sa-danger-soft)] cursor-pointer" aria-label="Delete job">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {myJobs.length === 0 && <p className="text-xs text-[var(--sa-text-muted)]">No jobs owned by this company yet.</p>}
            </div>
          </div>
        )}

        {/* ASSESSMENT BUILDER */}
        {tab === 'assessments' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Assessment Builder</h1>
            <div className="sa-card rounded-2xl p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input value={asmTitle} onChange={(e) => setAsmTitle(e.target.value)} placeholder="Assessment title" className="sm:col-span-2 px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <select value={asmRoleId} onChange={(e) => setAsmRoleId(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  {ROLE_CATALOGUE_REFERENCE.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                </select>
                <div className="flex gap-2">
                  <input type="number" min={10} max={180} value={asmDuration} onChange={(e) => setAsmDuration(Number(e.target.value))} title="Duration minutes" className="w-1/2 px-2 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                  <input type="number" min={30} max={95} value={asmPass} onChange={(e) => setAsmPass(Number(e.target.value))} title="Pass %" className="w-1/2 px-2 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={asmMode} onChange={(e) => setAsmMode(e.target.value as 'standard' | 'adaptive')} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  <option value="standard">Mode: Standard Fixed-Form</option>
                  <option value="adaptive">Mode: Adaptive (Rule-Based)</option>
                </select>
                <select value={asmRubricId} onChange={(e) => setAsmRubricId(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  {db.rubrics.map((r) => <option key={r.id} value={r.id}>Rubric: {r.name}</option>)}
                </select>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] cursor-pointer">
                  <input type="checkbox" checked={asmRandomize} onChange={(e) => setAsmRandomize(e.target.checked)} className="accent-[var(--sa-accent)]" />
                  <span>Randomize question order</span>
                </label>
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto border border-[var(--sa-border)] rounded-xl p-3">
                <div className="font-semibold text-[var(--sa-text)] mb-1">Select Questions ({asmSelectedQIds.length} chosen)</div>
                {db.questions.filter((q) => q.approvalStatus !== 'archived').map((q) => {
                  const checked = asmSelectedQIds.includes(q.id);
                  return (
                    <label key={q.id} className="flex items-start gap-2 py-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setAsmSelectedQIds((prev) =>
                            checked ? prev.filter((id) => id !== q.id) : [...prev, q.id],
                          )
                        }
                        className="mt-0.5 accent-[var(--sa-accent)]"
                      />
                      <span className="text-[var(--sa-text-secondary)]">
                        <strong className="text-[var(--sa-text)]">[{q.marks}m · {q.type}]</strong> {q.skill}: {q.prompt.slice(0, 95)}
                      </span>
                    </label>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!asmTitle.trim() || asmSelectedQIds.length === 0) return notify('err', 'Provide title and select at least 1 question.');
                  const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === asmRoleId) ?? ROLE_CATALOGUE_REFERENCE[0];
                  saveAssessment({
                    title: asmTitle.trim(),
                    roleId: asmRoleId,
                    levelId: role.levels[0]?.id ?? 'lvl-1',
                    companyId: company?.id ?? companyId,
                    kind: 'company',
                    mode: asmMode,
                    randomizeOrder: asmRandomize,
                    version: 1,
                    difficulty: 'medium',
                    durationMinutes: Math.max(5, Number.isFinite(asmDuration) ? Math.round(asmDuration) : 30),
                    passingScorePercent: Math.min(100, Math.max(10, Number.isFinite(asmPass) ? Math.round(asmPass) : 65)),
                    questionIds: asmSelectedQIds,
                    rubricId: asmRubricId || db.rubrics[0]?.id || '',
                    status: 'approved',
                  });
                  setAsmTitle('');
                  notify('ok', `${asmMode === 'adaptive' ? 'Adaptive' : 'Standard'} assessment saved and published.`);
                }}
                className="sa-cta-glow px-4 py-2 rounded-xl font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
              >
                Save & Publish Assessment
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.assessments.map((a) => (
                <div key={a.id} className="sa-card rounded-2xl p-5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[var(--sa-text)]">{a.title}</span>
                    <DemoBadge label={a.status} tone={a.status === 'approved' ? 'success' : 'warning'} />
                  </div>
                  <div className="text-[var(--sa-text-muted)]">
                    {getRoleLabel(a.roleId)} ({getLevelLabel(a.roleId, a.levelId)}) · {a.mode ?? 'standard'} · v{a.version ?? 1} · {a.questionIds.length} Qs · {a.durationMinutes} min · Pass {a.passingScorePercent}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUESTION BANK + GENERATOR + CSV IMPORT */}
        {tab === 'questions' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">Question Bank & Template Generator</h1>

            {/* Deterministic Question Generator */}
            <div className="sa-card rounded-2xl p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-bold text-[var(--sa-text)] text-sm">
                  <Sparkles className="w-4 h-4 text-[var(--sa-accent)]" />
                  <span>Generate Draft Questions (Seeded Local Templates)</span>
                </div>
                <DemoBadge label="Demo Intelligence Engine" tone="info" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                <input value={genSkill} onChange={(e) => setGenSkill(e.target.value)} placeholder="Skill" className="px-2.5 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <input value={genSubtopic} onChange={(e) => setGenSubtopic(e.target.value)} placeholder="Subtopic" className="px-2.5 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <select value={genType} onChange={(e) => setGenType(e.target.value as DemoQuestionType)} className="px-2.5 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  <option value="mcq">MCQ</option>
                  <option value="multi_select">Multi-Select</option>
                  <option value="true_false">True/False</option>
                  <option value="short_answer">Short Answer</option>
                  <option value="coding">Coding</option>
                  <option value="sql">SQL</option>
                  <option value="debugging">Debugging</option>
                  <option value="scenario">Scenario</option>
                </select>
                <select value={genDiff} onChange={(e) => setGenDiff(e.target.value as DifficultyLevel)} className="px-2.5 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </select>
                <input type="number" min={1} max={5} value={genCount} onChange={(e) => setGenCount(Number(e.target.value))} title="Count" className="px-2.5 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <button
                  type="button"
                  onClick={() => {
                    const items = generateQuestionsToBank({
                      roleId: asmRoleId,
                      skill: genSkill.trim() || 'Core Skills',
                      subtopic: genSubtopic.trim(),
                      difficulty: genDiff,
                      type: genType,
                      count: Math.max(1, Math.min(5, genCount)),
                      seed: genSeed,
                    });
                    setGenSeed((s) => s + 17);
                    notify('ok', `Generated ${items.length} parameterized draft question(s) for ${genSkill}.`);
                  }}
                  className="sa-cta-glow px-3 py-2 rounded-xl font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
                >
                  Generate
                </button>
              </div>
            </div>

            {/* Add Manual & CSV Import */}
            <div className="sa-card rounded-2xl p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--sa-text)]">Add Manual Question or Import CSV</span>
                <div>
                  <button
                    type="button"
                    onClick={() => csvInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sa-border-strong)] font-medium cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Import CSV</span>
                  </button>
                  <input ref={csvInputRef} type="file" accept=".csv,text/csv" onChange={handleCsvImport} className="hidden" />
                </div>
              </div>
              {csvFeedback && <p className="text-[var(--sa-accent)]">{csvFeedback}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input value={newQSkill} onChange={(e) => setNewQSkill(e.target.value)} placeholder="Skill" className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
                <select value={newQType} onChange={(e) => setNewQType(e.target.value as DemoQuestionType)} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                  <option value="mcq">MCQ</option>
                  <option value="short_answer">Short Answer</option>
                  <option value="scenario">Scenario</option>
                  <option value="debugging">Debugging</option>
                </select>
                <input value={newQPrompt} onChange={(e) => setNewQPrompt(e.target.value)} placeholder="Question statement..." className="sm:col-span-2 px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </div>
              {duplicateMatches.length > 0 && (
                <div className="rounded-xl border border-[var(--sa-warning)]/40 bg-[var(--sa-warning-soft)] px-3.5 py-2.5 text-[11px] text-[var(--sa-warning)]">
                  <strong>Potential duplicate detected ({duplicateMatches[0].similarityPercent}% token similarity):</strong>{' '}
                  "{duplicateMatches[0].prompt.slice(0, 110)}..."
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!newQPrompt.trim()) return;
                  saveQuestion({
                    roleId: 'role-frontend',
                    skill: newQSkill.trim() || 'General',
                    subtopic: 'Manual Entry',
                    difficulty: 'medium',
                    type: newQType,
                    prompt: newQPrompt.trim(),
                    options: newQType === 'mcq' ? ['Option A', 'Option B', 'Option C', 'Option D'] : undefined,
                    correctOptionIndex: newQType === 'mcq' ? 0 : undefined,
                    keywords: newQSkill.toLowerCase().split(/\s+/).filter(Boolean),
                    marks: 10,
                    expectedMinutes: 3,
                    source: 'employer_uploaded',
                    approvalStatus: 'draft',
                  });
                  setNewQPrompt('');
                  notify('ok', 'Added draft question to bank.');
                }}
                className="px-3.5 py-2 rounded-xl font-semibold bg-[var(--sa-surface-muted)] text-[var(--sa-accent)] cursor-pointer"
              >
                Save Manual Question
              </button>
            </div>

            {/* Search / Filter / Sort */}
            <div className="flex flex-wrap gap-2.5 text-xs">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[var(--sa-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input value={qSearch} onChange={(e) => setQSearch(e.target.value)} placeholder="Search questions..." className="w-full pl-8 pr-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </div>
              <select value={qRoleFilter} onChange={(e) => setQRoleFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                <option value="ALL">All Roles</option>
                {ROLE_CATALOGUE_REFERENCE.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
              <select value={qTypeFilter} onChange={(e) => setQTypeFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                <option value="ALL">All Types</option>
                <option value="mcq">MCQ</option>
                <option value="coding">Coding</option>
                <option value="sql">SQL</option>
                <option value="scenario">Scenario</option>
                <option value="short_answer">Short Answer</option>
              </select>
              <select value={qSort} onChange={(e) => setQSort(e.target.value as 'newest' | 'marks')} className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]">
                <option value="newest">Sort: Newest</option>
                <option value="marks">Sort: Marks</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {filteredQuestions.map((q: DemoQuestion) => (
                <div key={q.id} className="sa-card rounded-2xl p-4 text-xs flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular font-bold text-[var(--sa-accent)]">{q.marks}m</span>
                      <span className="font-semibold text-[var(--sa-text)]">{q.skill}</span>
                      <span className="text-[var(--sa-text-muted)]">· {q.type.replace('_', ' ')} · {q.difficulty} · v{q.version ?? 1} · {q.source}</span>
                      <DemoBadge label={q.approvalStatus} tone={q.approvalStatus === 'approved' ? 'success' : q.approvalStatus === 'rejected' ? 'danger' : q.approvalStatus === 'archived' ? 'neutral' : 'warning'} />
                    </div>
                    <p className="text-[var(--sa-text-secondary)]">{q.prompt}</p>
                    {q.explanation && <p className="text-[11px] text-[var(--sa-text-muted)]">Explanation: {q.explanation}</p>}
                  </div>
                  <div className="flex gap-1.5">
                    {q.approvalStatus !== 'approved' && (
                      <button type="button" onClick={() => setQuestionApproval(q.id, 'approved')} className="px-2.5 py-1 rounded-lg bg-[var(--sa-success-soft)] text-[var(--sa-success)] font-medium cursor-pointer">
                        Approve
                      </button>
                    )}
                    {q.approvalStatus !== 'rejected' && (
                      <button type="button" onClick={() => setQuestionApproval(q.id, 'rejected')} className="px-2.5 py-1 rounded-lg bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] font-medium cursor-pointer">
                        Reject
                      </button>
                    )}
                    {q.approvalStatus !== 'archived' && (
                      <button type="button" onClick={() => setQuestionApproval(q.id, 'archived')} className="px-2.5 py-1 rounded-lg bg-[var(--sa-surface-muted)] text-[var(--sa-text-secondary)] cursor-pointer">
                        Archive
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CANDIDATES (BLIND + COUNTERFACTUAL SHORTLIST + IDENTITY REVEAL) */}
        {(tab === 'candidates' || tab === 'shortlists') && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">
                  {tab === 'shortlists' ? 'Shortlisted Candidates' : 'Anonymous Candidate Evaluation'}
                </h1>
                <p className="text-xs text-[var(--sa-text-secondary)] mt-1">
                  Updates synchronize live with the candidate’s Applications dashboard. Reveal requires confirmation & logs an audit event.
                </p>
              </div>
              {tab === 'candidates' && (
                <div className="flex p-1 rounded-xl bg-[var(--sa-surface-muted)] text-xs">
                  <button type="button" onClick={() => setCompareMode('blind')} className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${compareMode === 'blind' ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm' : 'text-[var(--sa-text-secondary)]'}`}>
                    Blind Skill View
                  </button>
                  <button type="button" onClick={() => setCompareMode('matrix')} className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${compareMode === 'matrix' ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm' : 'text-[var(--sa-text-secondary)]'}`}>
                    Compare ({compareIds.length}/3)
                  </button>
                  <button type="button" onClick={() => setCompareMode('counterfactual')} className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${compareMode === 'counterfactual' ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm' : 'text-[var(--sa-text-secondary)]'}`}>
                    Blind vs. Résumé Demo
                  </button>
                </div>
              )}
            </div>

            {compareMode === 'matrix' && tab === 'candidates' ? (
              <div className="sa-card rounded-2xl p-6 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Anonymous Side-by-Side Matrix (Up to 3 Candidates)</h2>
                  <button type="button" onClick={() => setCompareIds([])} className="text-[11px] font-semibold text-[var(--sa-accent)] hover:underline cursor-pointer">Clear Selection</button>
                </div>
                {compareIds.length === 0 ? (
                  <p className="text-[var(--sa-text-secondary)]">Switch to <strong>Blind Skill View</strong> and check "Compare" on up to 3 candidates to inspect them side by side without names or colleges.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--sa-border)] text-[var(--sa-text-muted)]">
                          <th className="py-2 pr-4">Metric</th>
                          {compareIds.map((id) => {
                            const app = myApps.find((a) => a.id === id);
                            return <th key={id} className="py-2 pr-4 font-mono-tabular text-[var(--sa-accent)]">{app?.anonymousRef ?? id}</th>;
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--sa-border)]">
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[var(--sa-text)]">FairScore</td>
                          {compareIds.map((id) => {
                            const app = myApps.find((a) => a.id === id);
                            const sub = app ? db.submissions.find((s) => s.userId === app.userId) : undefined;
                            return <td key={id} className="py-2.5 pr-4 font-mono-tabular font-bold">{sub?.scorePercent ?? app?.latestScorePercent ?? '—'}%</td>;
                          })}
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[var(--sa-text)]">Role Match</td>
                          {compareIds.map((id) => {
                            const app = myApps.find((a) => a.id === id);
                            return <td key={id} className="py-2.5 pr-4 font-mono-tabular">{app?.matchPercent ?? 0}%</td>;
                          })}
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[var(--sa-text)]">Authenticity</td>
                          {compareIds.map((id) => {
                            const app = myApps.find((a) => a.id === id);
                            const sub = app ? db.submissions.find((s) => s.userId === app.userId) : undefined;
                            return <td key={id} className="py-2.5 pr-4 capitalize">{sub?.authenticityStatus ?? 'pending'}</td>;
                          })}
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[var(--sa-text)]">Reviewed Projects</td>
                          {compareIds.map((id) => {
                            const app = myApps.find((a) => a.id === id);
                            const prof = app ? db.profiles.find((p) => p.userId === app.userId) : undefined;
                            const reviewed = prof?.projects.filter((p) => p.evidenceStatus === 'reviewed').length ?? 0;
                            return <td key={id} className="py-2.5 pr-4">{reviewed}/{prof?.projects.length ?? 0}</td>;
                          })}
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[var(--sa-text)]">Skill Defense Avg</td>
                          {compareIds.map((id) => {
                            const app = myApps.find((a) => a.id === id);
                            const def = app ? db.skillDefenseAttempts.find((d) => d.userId === app.userId) : undefined;
                            return <td key={id} className="py-2.5 pr-4 font-mono-tabular">{def ? `${def.averageScore}%` : '—'}</td>;
                          })}
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 font-semibold text-[var(--sa-text)]">Status</td>
                          {compareIds.map((id) => {
                            const app = myApps.find((a) => a.id === id);
                            return <td key={id} className="py-2.5 pr-4 uppercase">{app?.status.replace('_', ' ') ?? '—'}</td>;
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : null}

            {compareMode === 'counterfactual' && tab === 'candidates' ? (
              <div className="sa-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DemoBadge label="Simulated FH-4 Shortlist Comparison (NOT an actual hiring decision)" tone="warning" />
                  <span className="text-[11px] text-[var(--sa-text-muted)]">No protected demographic attributes are used or inferred.</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--sa-border)] text-[var(--sa-text-muted)]">
                        <th className="py-2 pr-4">Candidate Ref</th>
                        <th className="py-2 pr-4">College Tier (Demo)</th>
                        <th className="py-2 pr-4">Résumé Rank</th>
                        <th className="py-2 pr-4">Blind Skill Rank</th>
                        <th className="py-2 pr-4">Skill Score</th>
                        <th className="py-2 pr-4">Rank Shift</th>
                        <th className="py-2">Selection Explanation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--sa-border)]">
                      {analytics.blindVsResumeComparison.map((row) => {
                        const movedUp = row.blindSkillRank < row.resumeBaselineRank;
                        const movedDown = row.blindSkillRank > row.resumeBaselineRank;
                        const explanation = movedUp
                          ? `Promoted on demonstrated task score (${row.scorePercent}%) after removing college/CGPA filter.`
                          : movedDown
                            ? `Ranked lower under blind evidence (${row.scorePercent}%) despite baseline college/CGPA screen.`
                            : `Consistent across both résumé baseline and blind task score (${row.scorePercent}%).`;
                        return (
                          <tr key={row.anonymousRef}>
                            <td className="py-3 pr-4 font-mono-tabular font-bold text-[var(--sa-accent)]">{row.anonymousRef}</td>
                            <td className="py-3 pr-4 capitalize">{row.collegeTier} ({row.cgpa} CGPA)</td>
                            <td className="py-3 pr-4 font-mono-tabular">#{row.resumeBaselineRank}</td>
                            <td className="py-3 pr-4 font-mono-tabular font-bold">#{row.blindSkillRank}</td>
                            <td className="py-3 pr-4 font-mono-tabular">{row.scorePercent}%</td>
                            <td className="py-3 pr-4 font-medium text-[var(--sa-success)]">{row.deltaLabel}</td>
                            <td className="py-3 text-[var(--sa-text-secondary)] max-w-xs">{explanation}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : compareMode === 'matrix' && tab === 'candidates' ? null : (
              <div className="grid grid-cols-1 gap-4">
                {(tab === 'shortlists' ? shortlistedApps : myApps).map((app) => {
                  const sub = db.submissions.find((s) => s.userId === app.userId);
                  const prof = db.profiles.find((p) => p.userId === app.userId);
                  const job = db.jobs.find((j) => j.id === app.jobId);
                  const isCompared = compareIds.includes(app.id);
                  return (
                    <div key={app.id} className="sa-card rounded-2xl p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {tab === 'candidates' && (
                              <input
                                type="checkbox"
                                checked={isCompared}
                                onChange={() => {
                                  setCompareIds((prev) =>
                                    isCompared
                                      ? prev.filter((x) => x !== app.id)
                                      : prev.length >= 3
                                        ? prev
                                        : [...prev, app.id],
                                  );
                                }}
                                aria-label={`Compare ${app.anonymousRef}`}
                                className="accent-[var(--sa-accent)] cursor-pointer"
                              />
                            )}
                            <span className="font-mono-tabular text-base font-bold text-[var(--sa-accent)]">
                              {app.identityRevealed && prof ? `${prof.fullName} (${app.anonymousRef})` : app.anonymousRef}
                            </span>
                            {app.identityRevealed ? (
                              <DemoBadge label="Identity Revealed (Audited)" tone="warning" />
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-[var(--sa-text-muted)]">
                                <EyeOff className="w-3.5 h-3.5" /> Identity & College Hidden
                              </span>
                            )}
                            {sub && <AuthenticityBadge status={sub.authenticityStatus} />}
                          </div>
                          <div className="text-xs text-[var(--sa-text-secondary)]">
                            Role: {job?.title ?? 'Sample Role'} · Match {app.matchPercent}% · Status:{' '}
                            <strong className="uppercase text-[var(--sa-text)]">{app.status.replace('_', ' ')}</strong>
                          </div>
                          {app.identityRevealed && prof && (
                            <div className="text-xs text-[var(--sa-text-muted)]">
                              {prof.collegeName} ({prof.collegeTier}) · {prof.cgpa} CGPA · {prof.city}, {prof.state}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-mono-tabular text-2xl font-bold text-[var(--sa-accent)]">
                            {sub?.scorePercent ?? app.latestScorePercent ?? '—'}%
                          </div>
                          <div className="text-[11px] text-[var(--sa-text-muted)]">FairScore</div>
                        </div>
                      </div>

                      {sub && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          {sub.skillBreakdown.slice(0, 4).map((sk) => (
                            <div key={sk.skill} className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] px-3 py-2">
                              <div className="text-[var(--sa-text-muted)] truncate">{sk.skill}</div>
                              <div className="font-mono-tabular font-bold text-[var(--sa-text)]">{sk.scorePercent}%</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {app.statusHistory && app.statusHistory.length > 0 && (
                        <div className="text-[11px] text-[var(--sa-text-muted)] flex flex-wrap gap-2">
                          <span className="font-semibold text-[var(--sa-text)]">History:</span>
                          {app.statusHistory.slice(-3).map((h, i) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] capitalize">
                              {h.status.replace('_', ' ')} ({new Date(h.timestamp).toLocaleDateString()})
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--sa-border)] text-xs">
                        <button type="button" onClick={() => { updateApplicationStatus(app.id, 'shortlisted'); notify('ok', `${app.anonymousRef} shortlisted — candidate notified.`); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-[var(--sa-success)] text-white cursor-pointer">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Shortlist
                        </button>
                        <button type="button" onClick={() => { updateApplicationStatus(app.id, 'interview'); notify('ok', `${app.anonymousRef} moved to Interview stage.`); }} className="px-3 py-1.5 rounded-lg font-semibold bg-[var(--sa-accent)] text-white cursor-pointer">
                          Move to Interview
                        </button>
                        <button type="button" onClick={() => { updateApplicationStatus(app.id, 'hold'); notify('ok', `${app.anonymousRef} placed on Hold.`); }} className="px-3 py-1.5 rounded-lg font-medium border border-[var(--sa-border-strong)] cursor-pointer">
                          Hold
                        </button>
                        <button type="button" onClick={() => { updateApplicationStatus(app.id, 'under_review'); notify('ok', `${app.anonymousRef} moved to Under Review.`); }} className="px-3 py-1.5 rounded-lg font-medium border border-[var(--sa-border-strong)] cursor-pointer">
                          Mark Review
                        </button>
                        <button type="button" onClick={() => { updateApplicationStatus(app.id, 'rejected'); notify('ok', `${app.anonymousRef} status set to Rejected.`); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-[var(--sa-danger)] bg-[var(--sa-danger-soft)] cursor-pointer">
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                        <button type="button" onClick={() => setEvidenceAppId(app.id)} className="px-3 py-1.5 rounded-lg font-medium bg-[var(--sa-surface-muted)] text-[var(--sa-text)] cursor-pointer">
                          Evidence Card
                        </button>
                        {!app.identityRevealed && (
                          <button type="button" onClick={() => setRevealTargetId(app.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-[var(--sa-accent-soft)] text-[var(--sa-accent)] cursor-pointer ml-auto">
                            <Eye className="w-3.5 h-3.5" /> Authorize Reveal
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* REPORTS */}
        {tab === 'reports' && (() => {
          const profileFields = [
            Boolean(company?.name),
            Boolean(company?.industry),
            Boolean(company?.location),
            Boolean(company?.website),
            Boolean(company?.description),
            Boolean(company?.hiringPreferences),
          ];
          const completenessPct = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);
          const resolvedReviews = db.reviewCases.filter((r) => r.status === 'resolved').length;
          const totalReviews = Math.max(1, db.reviewCases.length);
          const avgScoreConsistency = (() => {
            if (db.submissions.length < 2) return null;
            const scores = db.submissions.map((s) => s.scorePercent);
            const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
            const variance = scores.reduce((sum, sc) => sum + (sc - avg) ** 2, 0) / scores.length;
            return Math.max(0, Math.round(100 - Math.sqrt(variance)));
          })();
          const shortlistRate = myApps.length > 0 ? Math.round((shortlistedApps.length / myApps.length) * 100) : 0;

          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">{t.employerTrustAnalytics} & BiasLens</h1>
                <DemoBadge label="Local Demo Metrics Only" tone="warning" />
              </div>
              <p className="text-xs text-[var(--sa-text-secondary)]">{analytics.caveat}</p>

              {/* Employer Trust Analytics KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Profile Complete</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--sa-accent)]">{completenessPct}%</div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Completed Exams</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--sa-text)]">{db.submissions.length}</div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Shortlist Activity</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--sa-success)]">{shortlistRate}%</div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Review Closure</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--sa-text)]">{resolvedReviews}/{db.reviewCases.length}</div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Score Consistency</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--sa-text)]">{avgScoreConsistency !== null ? `${avgScoreConsistency}%` : '—'}</div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Blind Hiring</div>
                  <div className="mt-1 font-semibold text-sm text-[var(--sa-success)]">{company?.blindHiringEnabled ? 'Enabled' : 'Disabled'}</div>
                </div>
              </div>

              <div className="sa-card rounded-2xl p-5 text-xs space-y-1.5">
                <div className="font-bold text-[var(--sa-text)]">Candidate Experience & Review Turnaround Summary (Demo)</div>
                <p className="text-[var(--sa-text-secondary)]">
                  {resolvedReviews} of {db.reviewCases.length} flagged review case(s) resolved ({Math.round((resolvedReviews / totalReviews) * 100)}%). {t.blindEvaluationNote}
                </p>
                <p className="text-[11px] text-[var(--sa-text-muted)]">
                  Candidate satisfaction surveys and SLA turnaround timers require live backend telemetry in production; values above summarize local demo state only.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="sa-card rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Score Distribution</h2>
                  <HorizontalBarList
                    max={Math.max(1, ...analytics.scoreBuckets.map((b) => b.count))}
                    unit=" subs"
                    items={analytics.scoreBuckets.map((b) => ({ label: b.label, value: b.count, tone: 'accent' }))}
                  />
                </div>
                <div className="sa-card rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Average Skill Performance</h2>
                  <HorizontalBarList
                    items={analytics.skillAverages.map((s) => ({
                      label: s.skill,
                      value: s.average,
                      tone: s.average >= 70 ? 'success' : s.average >= 50 ? 'warning' : 'danger',
                    }))}
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* SETTINGS */}
        {tab === 'settings' && company && (
          <div className="sa-card rounded-2xl p-6 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl font-bold text-[var(--sa-text)]">Company Settings & Verification</h1>
              <DemoBadge
                label={company.verificationStatus.replace(/_/g, ' ')}
                tone={company.verificationStatus === 'verified' ? 'success' : company.verificationStatus === 'suspended' || company.verificationStatus === 'rejected' ? 'danger' : 'warning'}
              />
            </div>
            {company.verificationNote && (
              <div className="rounded-xl bg-[var(--sa-accent-soft)] px-3.5 py-2 text-[var(--sa-accent)]">
                Admin Verification Note: {company.verificationNote}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="font-medium text-[var(--sa-text-secondary)]">Company Name</span>
                <input value={company.name} onChange={(e) => updateCompany(company.id, { name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[var(--sa-text-secondary)]">Industry</span>
                <input value={company.industry} onChange={(e) => updateCompany(company.id, { industry: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[var(--sa-text-secondary)]">Description</span>
                <textarea rows={2} value={company.description ?? ''} onChange={(e) => updateCompany(company.id, { description: e.target.value })} placeholder="Describe your engineering team and skill-first hiring philosophy..." className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[var(--sa-text-secondary)]">Hiring Preferences</span>
                <input value={company.hiringPreferences ?? ''} onChange={(e) => updateCompany(company.id, { hiringPreferences: e.target.value })} placeholder="e.g., Remote-first, project proof prioritized over college tier" className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[var(--sa-text-secondary)]">Default Passing Threshold %</span>
                <input type="number" min={40} max={95} value={company.defaultPassingScore} onChange={(e) => updateCompany(company.id, { defaultPassingScore: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]" />
              </label>
              <label className="flex items-center gap-2 pt-5">
                <input type="checkbox" checked={company.blindHiringEnabled} onChange={(e) => updateCompany(company.id, { blindHiringEnabled: e.target.checked })} className="accent-[var(--sa-accent)]" />
                <span className="font-medium text-[var(--sa-text)]">Require Blind Evaluation before Identity Reveal</span>
              </label>
            </div>
            {(company.verificationStatus === 'not_submitted' || company.verificationStatus === 'more_info_required') && (
              <button
                type="button"
                onClick={() => {
                  updateCompany(company.id, { verificationStatus: 'pending' });
                  notify('ok', 'Submitted company profile for demo admin verification.');
                }}
                className="px-4 py-2 rounded-xl font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
              >
                Submit for Verification
              </button>
            )}
          </div>
        )}
      </div>

      {/* Authorized Reveal Confirmation Modal */}
      {revealTargetId && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="sa-card rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--sa-text)]">Authorize demo identity reveal?</h3>
            <p className="text-xs text-[var(--sa-text-secondary)] leading-relaxed">
              This will reveal the candidate’s name, college, and CGPA for this application and append an audit event. True security enforcement requires backend authorization in production.
            </p>
            <input
              value={revealReason}
              onChange={(e) => setRevealReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-xs"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRevealTargetId(null)} className="px-4 py-2 rounded-xl text-xs font-medium border border-[var(--sa-border-strong)] cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  revealCandidateIdentity(revealTargetId, revealReason.trim() || 'Authorized shortlist reveal');
                  setRevealTargetId(null);
                  notify('ok', 'Demo identity reveal logged to Audit Trail.');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
              >
                Confirm Reveal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Anonymous Evidence Card Modal */}
      {evidenceApp && (() => {
        const sub = db.submissions.find((s) => s.userId === evidenceApp.userId);
        const prof = db.profiles.find((p) => p.userId === evidenceApp.userId);
        const defenses = db.skillDefenseAttempts.filter((d) => d.userId === evidenceApp.userId);
        return (
          <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
            <div className="sa-card rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 text-xs">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--sa-border)]">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--sa-text)]">
                    Anonymous Evidence Card · {evidenceApp.anonymousRef}
                  </h3>
                  <p className="text-[var(--sa-text-muted)]">Identity, college name, and CGPA are redacted until authorized reveal.</p>
                </div>
                <button type="button" onClick={() => setEvidenceAppId(null)} className="px-3 py-1.5 rounded-lg border border-[var(--sa-border-strong)] cursor-pointer">Close</button>
              </div>
              {sub && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--sa-text)]">{sub.assessmentTitle}</span>
                    <span className="font-mono-tabular font-bold text-[var(--sa-accent)] text-sm">{sub.scorePercent}% FairScore</span>
                  </div>
                  {sub.assessmentSnapshot && (
                    <div className="text-[11px] text-[var(--sa-text-muted)]">{sub.assessmentSnapshot.comparabilityNote}</div>
                  )}
                  <HorizontalBarList
                    items={sub.skillBreakdown.map((sk) => ({
                      label: sk.skill,
                      value: sk.scorePercent,
                      tone: sk.scorePercent >= 70 ? 'success' : sk.scorePercent >= 50 ? 'warning' : 'danger',
                    }))}
                  />
                </div>
              )}
              {prof && prof.projects.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--sa-border)]">
                  <div className="font-bold text-[var(--sa-text)]">Project Proof ({prof.projects.length})</div>
                  {prof.projects.map((p) => (
                    <div key={p.id} className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--sa-text)]">{p.title}</span>
                        <DemoBadge label={(p.evidenceStatus ?? 'candidate_provided').replace(/_/g, ' ')} tone={p.evidenceStatus === 'reviewed' ? 'success' : 'info'} />
                      </div>
                      <p className="text-[var(--sa-text-secondary)]">{p.summary}</p>
                      {p.reviewerFeedback && <p className="text-[11px] text-[var(--sa-accent)]">Reviewer: {p.reviewerFeedback}</p>}
                    </div>
                  ))}
                </div>
              )}
              {defenses.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--sa-border)]">
                  <div className="font-bold text-[var(--sa-text)]">Skill Defense Summary</div>
                  <div className="text-[var(--sa-text-secondary)]">Latest provisional average: <strong className="font-mono-tabular text-[var(--sa-accent)]">{defenses[0].averageScore}%</strong> across {defenses[0].answers.length} follow-up prompt(s).</div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
      </div>
    </div>
  );
}
