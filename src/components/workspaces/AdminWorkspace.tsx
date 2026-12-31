import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  CheckSquare,
  Download,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { computeBiasAnalytics } from '../../services/intelligenceEngine';
import type { ChecklistTask } from '../../types/domain';
import type { CompanyVerificationStatus } from '../../types/demo';
import { DemoBadge } from '../common/DemoBadge';
import { HorizontalBarList } from '../common/SimpleCharts';
import {
  WORKSPACE_THEMES,
  WorkspaceAmbientBg,
  WorkspaceHeroBanner,
  WorkspaceMetricCard,
  WorkspaceSidebarHeader,
} from '../common/WorkspaceShell';
import { ChecklistView } from '../shells/ChecklistView';

type AdmTab = 'dashboard' | 'users' | 'companies' | 'moderation' | 'analytics' | 'audit' | 'checklist';

const ADM_NAV: Array<{ id: AdmTab; label: string; Icon: React.ElementType }> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'users', label: 'Users', Icon: Users },
  { id: 'companies', label: 'Companies', Icon: Building2 },
  { id: 'moderation', label: 'Moderation', Icon: ShieldCheck },
  { id: 'analytics', label: 'BiasLens & Stats', Icon: BarChart3 },
  { id: 'audit', label: 'Audit Events', Icon: Activity },
  { id: 'checklist', label: 'Master Checklist', Icon: CheckSquare },
];

export function AdminWorkspace({
  tasks,
  lastSavedAt,
  onUpdateTask,
  onImportTasks,
  onResetChecklist,
  onSwitchWorkspace,
}: {
  tasks: ChecklistTask[];
  lastSavedAt: string;
  onUpdateTask: (id: string, patch: Partial<ChecklistTask>) => void;
  onImportTasks: (incoming: ChecklistTask[]) => void;
  onResetChecklist: () => void;
  onSwitchWorkspace: (route: '/app' | '/company' | '/reviewer') => void;
}) {
  const {
    db,
    storageEngine,
    setCompanyVerification,
    setQuestionApproval,
    setAssessmentApproval,
    revokeCertificate,
    resetAllDemoData,
    exportBackupJson,
    importBackupJson,
  } = useDemo();

  const [tab, setTab] = useState<AdmTab>('dashboard');
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [companyNotes, setCompanyNotes] = useState<Record<string, string>>({});
  const [revokeReason, setRevokeReason] = useState('Moderation review revocation (demo)');
  const backupInputRef = useRef<HTMLInputElement>(null);

  const analytics = useMemo(() => computeBiasAnalytics(db.submissions, db.profiles), [db.submissions, db.profiles]);

  const handleExportBackup = () => {
    const blob = new Blob([exportBackupJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skill-aegis-demo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBanner({ kind: 'ok', text: 'Exported full local demo database backup JSON.' });
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    setBanner(res.ok ? { kind: 'ok', text: 'Imported demo backup JSON cleanly.' } : { kind: 'err', text: res.error ?? 'Import failed.' });
    e.target.value = '';
  };

  return (
    <div className="relative">
      <WorkspaceAmbientBg role="admin" />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 pb-16">
      <aside className="hidden lg:block space-y-4">
        <div className="sa-card-pattern rounded-2xl p-3.5 space-y-1">
          <WorkspaceSidebarHeader
            role="admin"
            title="Demo Admin Console"
            subtitle={`Store: ${storageEngine}`}
          />
          {ADM_NAV.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium border cursor-pointer transition-all ${
                tab === id
                  ? `${WORKSPACE_THEMES.admin.activeNavBg} font-semibold shadow-sm`
                  : 'border-transparent text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-muted)] hover:text-[var(--sa-text)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="sa-card-pattern rounded-2xl p-4 space-y-2 text-xs">
          <div className="font-display font-bold text-[var(--sa-text)]">Preview Workspaces</div>
          <button type="button" onClick={() => onSwitchWorkspace('/app')} className="w-full text-left px-3 py-2 rounded-lg text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer transition-colors">Candidate (/app)</button>
          <button type="button" onClick={() => onSwitchWorkspace('/company')} className="w-full text-left px-3 py-2 rounded-lg text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer transition-colors">Employer (/company)</button>
          <button type="button" onClick={() => onSwitchWorkspace('/reviewer')} className="w-full text-left px-3 py-2 rounded-lg text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer transition-colors">Reviewer (/reviewer)</button>
        </div>
      </aside>

      <div className="space-y-5 min-w-0">
        <div className="lg:hidden flex gap-1.5 overflow-x-auto pb-1">
          {ADM_NAV.map(({ id, label }) => (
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

        {tab === 'dashboard' && (
          <div className="space-y-5">
            <WorkspaceHeroBanner
              role="admin"
              eyebrow="Governance · Local Demo Store"
              title="Local Demo Administration"
              subtitle={`Controls local demonstration state stored in ${storageEngine}. Not a global production admin console.`}
              ribbonLabel="Admin"
              badges={<DemoBadge label="Local Demo Store" tone="info" />}
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <WorkspaceMetricCard index={0} label="Users" value={db.users.length} subtext="Seeded & registered" accentColor="#3B82F6" />
              <WorkspaceMetricCard index={1} label="Submissions" value={db.submissions.length} subtext="Total evaluations" accentColor="#A05CFF" />
              <WorkspaceMetricCard index={2} label="Open Reviews" value={db.reviewCases.filter((r) => r.status !== 'resolved').length} subtext="Awaiting reviewer" accentColor="#F59E0B" />
              <WorkspaceMetricCard index={3} label="Audit Events" value={db.auditEvents.length} subtext="Immutable local log" accentColor="#10B981" />
            </div>

            {/* Backup & Safe Demo Reset */}
            <div
              style={{ '--sa-card-glow': 'rgba(59, 130, 246, 0.2)' } as React.CSSProperties}
              className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-6 space-y-3 text-xs"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, transparent, #3B82F6, transparent)' }}
              />
              <h2 className="font-display text-base font-bold text-[var(--sa-text)]">Demo Data Backup & Safe Reset</h2>
              <p className="text-[var(--sa-text-secondary)] leading-relaxed">
                Export or restore the entire local Skill-Aegis demo database (schema v1). Checklist progress uses a separate key and is preserved when resetting demo records.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button type="button" onClick={handleExportBackup} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer transition-colors">
                  <Download className="w-3.5 h-3.5" /> Export Demo Backup
                </button>
                <button type="button" onClick={() => backupInputRef.current?.click()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" /> Import Demo Backup
                </button>
                <input ref={backupInputRef} type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
                <button type="button" onClick={() => setResetConfirmOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold text-[var(--sa-danger)] bg-[var(--sa-danger-soft)] border border-[var(--sa-danger)]/20 cursor-pointer hover:opacity-90 transition-opacity">
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="sa-card rounded-2xl p-6 space-y-4">
            <h1 className="font-display text-xl font-bold text-[var(--sa-text)]">Demo Users ({db.users.length})</h1>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--sa-border)] text-[var(--sa-text-muted)]">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-4">Ref</th>
                    <th className="py-2">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sa-border)]">
                  {db.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-4 font-semibold text-[var(--sa-text)]">{u.fullName}</td>
                      <td className="py-2.5 pr-4 font-mono-tabular text-[var(--sa-text-secondary)]">{u.email}</td>
                      <td className="py-2.5 pr-4 capitalize">{u.role}</td>
                      <td className="py-2.5 pr-4 font-mono-tabular text-[var(--sa-accent)]">{u.anonymousRef}</td>
                      <td className="py-2.5"><DemoBadge label={u.isDemoAccount ? 'Seeded Demo' : 'Registered'} tone="info" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'companies' && (
          <div className="space-y-3">
            <h1 className="font-display text-xl font-bold text-[var(--sa-text)]">Company Verification (Demo)</h1>
            {db.companies.map((c) => (
              <div key={c.id} className="sa-card rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-display text-sm font-bold text-[var(--sa-text)]">{c.name}</div>
                    <div className="text-[var(--sa-text-muted)]">{c.industry} · {c.location} · {c.website}</div>
                    {c.description && <p className="mt-1 text-[var(--sa-text-secondary)]">{c.description}</p>}
                    {c.verificationNote && <p className="mt-1 text-[var(--sa-accent)]">Note: {c.verificationNote}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <DemoBadge
                      label={c.verificationStatus.replace(/_/g, ' ')}
                      tone={c.verificationStatus === 'verified' ? 'success' : c.verificationStatus === 'suspended' || c.verificationStatus === 'rejected' ? 'danger' : 'warning'}
                    />
                    <select
                      value={c.verificationStatus}
                      onChange={(e) => {
                        setCompanyVerification(c.id, e.target.value as CompanyVerificationStatus, companyNotes[c.id]);
                        setBanner({ kind: 'ok', text: `Updated ${c.name} verification status.` });
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
                    >
                      <option value="not_submitted">Not Submitted</option>
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="more_info_required">More Info Required</option>
                      <option value="rejected">Rejected</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>
                <input
                  value={companyNotes[c.id] ?? ''}
                  onChange={(e) => setCompanyNotes((prev) => ({ ...prev, [c.id]: e.target.value }))}
                  placeholder="Optional verification note sent to employer notifications..."
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'moderation' && (
          <div className="space-y-5">
            <h1 className="font-display text-xl font-bold text-[var(--sa-text)]">Question & Assessment Moderation</h1>
            <div className="sa-card rounded-2xl p-5 space-y-3 text-xs">
              <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Pending / Draft Questions</h2>
              {db.questions.filter((q) => q.approvalStatus !== 'approved').length === 0 ? (
                <p className="text-[var(--sa-text-muted)]">All questions are approved.</p>
              ) : (
                db.questions.filter((q) => q.approvalStatus !== 'approved').map((q) => (
                  <div key={q.id} className="rounded-xl border border-[var(--sa-border)] p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="max-w-2xl">
                      <div className="font-semibold text-[var(--sa-text)]">{q.skill} · {q.type} · ({q.approvalStatus})</div>
                      <p className="text-[var(--sa-text-secondary)]">{q.prompt}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => setQuestionApproval(q.id, 'approved')} className="px-3 py-1 rounded-lg bg-[var(--sa-success-soft)] text-[var(--sa-success)] font-medium cursor-pointer">Approve</button>
                      <button type="button" onClick={() => setQuestionApproval(q.id, 'rejected')} className="px-3 py-1 rounded-lg bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] font-medium cursor-pointer">Reject</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="sa-card rounded-2xl p-5 space-y-3 text-xs">
              <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Assessments</h2>
              {db.assessments.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-[var(--sa-border)] last:border-0">
                  <div>
                    <span className="font-semibold text-[var(--sa-text)]">{a.title}</span>
                    <span className="ml-2 text-[var(--sa-text-muted)]">({a.status} · {a.mode ?? 'standard'})</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => setAssessmentApproval(a.id, 'approved')} className="px-2.5 py-1 rounded-lg bg-[var(--sa-success-soft)] text-[var(--sa-success)] cursor-pointer">Approve</button>
                    <button type="button" onClick={() => setAssessmentApproval(a.id, 'archived')} className="px-2.5 py-1 rounded-lg bg-[var(--sa-surface-muted)] cursor-pointer">Archive</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="sa-card rounded-2xl p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Issued Demo Certificates ({db.certificates.length})</h2>
                <input
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="Revocation reason..."
                  className="px-2.5 py-1 rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] w-64 max-w-full"
                />
              </div>
              {db.certificates.length === 0 ? (
                <p className="text-[var(--sa-text-muted)]">No demo certificates issued yet.</p>
              ) : (
                db.certificates.map((cert) => (
                  <div key={cert.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-[var(--sa-border)] last:border-0">
                    <div>
                      <span className="font-mono-tabular font-semibold text-[var(--sa-accent)]">{cert.credentialId}</span>
                      <span className="ml-2 text-[var(--sa-text)]">{cert.roleTitle} ({cert.scorePercent}%)</span>
                      <span className="ml-2 text-[var(--sa-text-muted)]">· {cert.anonymousRef}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DemoBadge label={cert.status === 'revoked' ? 'revoked' : 'active'} tone={cert.status === 'revoked' ? 'danger' : 'success'} />
                      {cert.status !== 'revoked' && (
                        <button
                          type="button"
                          onClick={() => {
                            revokeCertificate(cert.id, revokeReason);
                            setBanner({ kind: 'ok', text: `Revoked ${cert.credentialId} in demo store.` });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] font-medium cursor-pointer"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'analytics' && (() => {
          const smallSample = db.submissions.length < 5;
          const byRoleMap = new Map<string, number[]>();
          for (const sub of db.submissions) {
            const list = byRoleMap.get(sub.roleId) ?? [];
            list.push(sub.scorePercent);
            byRoleMap.set(sub.roleId, list);
          }
          const rolePerformance = Array.from(byRoleMap.entries()).map(([roleId, scores]) => ({
            roleId,
            count: scores.length,
            avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
          }));
          const avgRoadmapProgress =
            db.roadmaps.length > 0
              ? Math.round(db.roadmaps.reduce((s, r) => s + r.progressPercent, 0) / db.roadmaps.length)
              : 0;
          const retakeDeltas = (() => {
            const byUser = new Map<string, number[]>();
            for (const sub of [...db.submissions].sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime())) {
              const arr = byUser.get(sub.userId) ?? [];
              arr.push(sub.scorePercent);
              byUser.set(sub.userId, arr);
            }
            const deltas: number[] = [];
            for (const scores of byUser.values()) {
              if (scores.length >= 2) deltas.push(scores[scores.length - 1] - scores[0]);
            }
            return deltas.length > 0 ? Math.round(deltas.reduce((a, b) => a + b, 0) / deltas.length) : null;
          })();

          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="font-display text-xl font-bold text-[var(--sa-text)]">BiasLens & Simulated Fairness Analytics</h1>
                <DemoBadge label="Sample Data Only" tone="warning" />
              </div>
              <p className="text-xs text-[var(--sa-text-secondary)]">{analytics.caveat}</p>

              {smallSample && (
                <div role="note" className="rounded-xl border border-[var(--sa-warning)]/40 bg-[var(--sa-warning-soft)] px-4 py-3 text-xs text-[var(--sa-warning)]">
                  <strong>Small-sample suppression active (n = {db.submissions.length} &lt; 5):</strong>{' '}
                  Parity ratios and statistical fairness conclusions are suppressed for small cohorts. Skill-Aegis never infers protected demographic attributes from names, colleges, or locations.
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Reviewer Score Adjustments</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-accent)]">
                    {db.submissions.filter((s) => s.fairScore.adjustedByReviewer).length}
                  </div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Flagged Submissions</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-warning)]">
                    {db.submissions.filter((s) => s.authenticityStatus !== 'consistent').length}
                  </div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Shortlist / Interview Rate</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-success)]">
                    {db.applications.length > 0
                      ? `${Math.round((db.applications.filter((a) => a.status === 'shortlisted' || a.status === 'interview').length / db.applications.length) * 100)}%`
                      : '0%'}
                  </div>
                </div>
                <div className="sa-card rounded-2xl p-4">
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Avg Roadmap Progress</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-text)]">
                    {avgRoadmapProgress}%
                  </div>
                  <div className="text-[10px] text-[var(--sa-text-muted)] mt-0.5">
                    {retakeDeltas !== null ? `Retake delta: ${retakeDeltas >= 0 ? '+' : ''}${retakeDeltas}%` : 'No retakes yet'}
                  </div>
                </div>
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
                  <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Skill Averages</h2>
                  <HorizontalBarList
                    items={analytics.skillAverages.map((s) => ({
                      label: s.skill,
                      value: s.average,
                      tone: s.average >= 70 ? 'success' : s.average >= 50 ? 'warning' : 'danger',
                    }))}
                  />
                </div>
              </div>

              <div className="sa-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Role-Wise Performance & Candidate Progression</h2>
                  <DemoBadge label="Cohort View (No Protected Attributes)" tone="info" />
                </div>
                {rolePerformance.length === 0 ? (
                  <p className="text-xs text-[var(--sa-text-muted)]">No submissions recorded yet.</p>
                ) : (
                  <HorizontalBarList
                    items={rolePerformance.map((rp) => ({
                      label: rp.roleId.replace('role-', '').toUpperCase(),
                      value: rp.avg,
                      sublabel: rp.count < 5 ? `(n=${rp.count} · small sample)` : `(n=${rp.count})`,
                      tone: rp.avg >= 70 ? 'success' : rp.avg >= 50 ? 'warning' : 'danger',
                    }))}
                  />
                )}
              </div>
            </div>
          );
        })()}

        {tab === 'audit' && (
          <div className="sa-card rounded-2xl p-6 space-y-3 text-xs">
            <h1 className="font-display text-xl font-bold text-[var(--sa-text)]">Demo Audit Trail ({db.auditEvents.length})</h1>
            <p className="text-[var(--sa-text-muted)]">Stored locally in your browser. Not tamper-proof production audit security.</p>
            <div className="divide-y divide-[var(--sa-border)]">
              {db.auditEvents.map((ev) => (
                <div key={ev.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="font-mono-tabular font-semibold text-[var(--sa-accent)]">{ev.action}</span>
                    <span className="mx-1.5 text-[var(--sa-text-muted)]">·</span>
                    <span className="font-medium text-[var(--sa-text)]">{ev.actorName} ({ev.actorRole})</span>
                    <p className="text-[var(--sa-text-secondary)] mt-0.5">{ev.detail}</p>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[var(--sa-text-muted)]">{new Date(ev.timestamp).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'checklist' && (
          <ChecklistView
            tasks={tasks}
            lastSavedAt={lastSavedAt}
            onUpdateTask={onUpdateTask}
            onImportTasks={onImportTasks}
            onReset={onResetChecklist}
          />
        )}
      </div>

      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="sa-card rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-display text-base font-bold text-[var(--sa-text)]">Reset local demo data?</h3>
            <p className="text-xs text-[var(--sa-text-secondary)]">
              Restores the default synthetic FH-4 seed data and logs you out. Your Checklist.html progress is preserved.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetConfirmOpen(false)} className="px-3.5 py-2 rounded-xl text-xs border border-[var(--sa-border-strong)] cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void resetAllDemoData();
                  setResetConfirmOpen(false);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-danger)] text-white cursor-pointer"
              >
                Reset Demo Store
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
