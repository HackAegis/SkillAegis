import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  ClipboardList,
  Database,
  FileCheck2,
  LayoutDashboard,
  Save,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { ROLE_CATALOGUE_REFERENCE } from '../../config/catalog';
import { useFirebase } from '../../firebase/FirebaseProvider';
import {
  createAssessmentBlueprint,
  deleteDraftBlueprint,
  listMyBlueprints,
  type AssessmentBlueprintRecord,
} from '../../firebase/repository';
import { validateBlueprintIntegrity } from '../../services/boundaries';
import type { AssessmentBlueprint } from '../../types/domain';
import { EmptyState } from '../common/FoundationUI';

type EmployerSection =
  | 'dashboard'
  | 'jobs'
  | 'assessments'
  | 'question-bank'
  | 'candidates'
  | 'shortlists'
  | 'reports'
  | 'settings';

const EMPLOYER_NAV: { id: EmployerSection; label: string; Icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs', Icon: Briefcase },
  { id: 'assessments', label: 'Assessments', Icon: ClipboardList },
  { id: 'question-bank', label: 'Question Bank', Icon: Database },
  { id: 'candidates', label: 'Candidates', Icon: Users },
  { id: 'shortlists', label: 'Shortlists', Icon: FileCheck2 },
  { id: 'reports', label: 'Reports', Icon: BarChart3 },
  { id: 'settings', label: 'Company Settings', Icon: Settings },
];

export function EmployerShell() {
  const { authReady, user } = useFirebase();
  const [section, setSection] = useState<EmployerSection>('dashboard');

  const [title, setTitle] = useState('SDE-1 Core Skills Blueprint');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [totalMarks, setTotalMarks] = useState(100);
  const [passingPercent, setPassingPercent] = useState(65);
  const [easy, setEasy] = useState(25);
  const [medium, setMedium] = useState(45);
  const [hard, setHard] = useState(20);
  const [expert, setExpert] = useState(10);
  const [roleId, setRoleId] = useState(ROLE_CATALOGUE_REFERENCE[0].id);

  const [savedBlueprints, setSavedBlueprints] = useState<AssessmentBlueprintRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const loadBlueprints = useCallback(async () => {
    if (!authReady || !user) {
      setSavedBlueprints([]);
      return;
    }
    try {
      const list = await listMyBlueprints(user.uid);
      setSavedBlueprints(list);
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to load blueprints.',
      });
    }
  }, [authReady, user]);

  useEffect(() => {
    void loadBlueprints();
  }, [loadBlueprints]);

  const selectedRole =
    ROLE_CATALOGUE_REFERENCE.find((r) => r.id === roleId) ?? ROLE_CATALOGUE_REFERENCE[0];

  const draftBlueprint: AssessmentBlueprint = {
    id: 'draft-validator',
    title,
    journeyType: 'company_assessment',
    roleId,
    levelId: selectedRole.levels[0].id,
    durationMinutes,
    totalMarks,
    passingThresholdPercent: passingPercent,
    randomizeOrder: true,
    useApprovedPoolOnly: true,
    difficultyDistribution: { easy, medium, hard, expert },
    version: 1,
    status: 'draft',
  };

  const validationErrors = validateBlueprintIntegrity(draftBlueprint);

  const handleSave = async () => {
    if (!user || validationErrors.length > 0) return;
    setSaving(true);
    setFeedback(null);
    try {
      await createAssessmentBlueprint({
        title,
        journeyType: 'company_assessment',
        roleId,
        levelId: selectedRole.levels[0].id,
        durationMinutes,
        totalMarks,
        passingThresholdPercent: passingPercent,
        easyPct: easy,
        mediumPct: medium,
        hardPct: hard,
        expertPct: expert,
        randomizeOrder: true,
        useApprovedPoolOnly: true,
      });
      setFeedback({ kind: 'ok', text: 'Draft assessment blueprint saved to Firestore.' });
      await loadBlueprints();
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to save blueprint.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDraftBlueprint(id);
      await loadBlueprints();
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete draft blueprint.',
      });
    }
  };

  return (
    <div className="pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 xl:col-span-2 sa-card rounded-2xl p-3">
          <div className="px-3 py-2 mb-1">
            <div className="text-xs font-semibold text-[var(--sa-accent)]">Company Workspace</div>
            <div className="text-[11px] text-[var(--sa-text-muted)] mt-0.5">
              Blind evaluation active
            </div>
          </div>
          <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-0.5" aria-label="Company navigation">
            {EMPLOYER_NAV.map(({ id, label, Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 lg:w-full ${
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

        <div className="lg:col-span-9 xl:col-span-10 space-y-6">
          {section === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Active job postings', value: 0 },
                  { label: 'Draft assessments', value: savedBlueprints.length },
                  { label: 'Pending reviews', value: 0 },
                  { label: 'Shortlisted candidates', value: 0 },
                ].map((m) => (
                  <div key={m.label} className="sa-card rounded-2xl p-5">
                    <div className="text-xs text-[var(--sa-text-muted)]">{m.label}</div>
                    <div className="mt-2 font-mono-tabular text-2xl font-bold text-[var(--sa-text)]">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
              <div className="sa-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-[var(--sa-text)]">
                    Start with a validated assessment blueprint
                  </h2>
                  <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                    Candidate identity stays privacy-protected until your team authorizes a shortlist reveal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSection('assessments')}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer whitespace-nowrap"
                >
                  Manage assessments
                </button>
              </div>
            </div>
          )}

          {section === 'assessments' && (
            <div className="space-y-6">
              <div className="sa-card rounded-2xl p-6 space-y-6">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--sa-text)]">
                    Assessment Blueprint Builder
                  </h2>
                  <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                    Both client validation and Firestore Security Rules enforce exact 100% difficulty ratios and approved-pool rules.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-medium text-[var(--sa-text-secondary)]">Title</span>
                    <input
                      type="text"
                      value={title}
                      maxLength={120}
                      onChange={(e) => setTitle(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm text-[var(--sa-text)]"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-medium text-[var(--sa-text-secondary)]">Role</span>
                    <select
                      value={roleId}
                      onChange={(e) => setRoleId(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm text-[var(--sa-text)]"
                    >
                      {ROLE_CATALOGUE_REFERENCE.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-[var(--sa-text-secondary)]">Duration (min)</span>
                    <input
                      type="number"
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm font-mono-tabular text-[var(--sa-text)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-[var(--sa-text-secondary)]">Passing threshold (%)</span>
                    <input
                      type="number"
                      value={passingPercent}
                      onChange={(e) => setPassingPercent(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm font-mono-tabular text-[var(--sa-text)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-[var(--sa-text-secondary)]">Total marks</span>
                    <input
                      type="number"
                      value={totalMarks}
                      onChange={(e) => setTotalMarks(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm font-mono-tabular text-[var(--sa-text)]"
                    />
                  </label>
                </div>

                <div className="pt-4 border-t border-[var(--sa-border)]">
                  <div className="text-xs font-medium text-[var(--sa-text-secondary)] mb-3">
                    Difficulty distribution (must total 100%)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Easy (%)', value: easy, setter: setEasy },
                      { label: 'Medium (%)', value: medium, setter: setMedium },
                      { label: 'Hard (%)', value: hard, setter: setHard },
                      { label: 'Expert (%)', value: expert, setter: setExpert },
                    ].map((item) => (
                      <label key={item.label} className="block">
                        <span className="text-xs text-[var(--sa-text-muted)]">{item.label}</span>
                        <input
                          type="number"
                          value={item.value}
                          onChange={(e) => item.setter(Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-sm font-mono-tabular text-[var(--sa-text)]"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--sa-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    {validationErrors.length === 0 ? (
                      <p className="text-sm font-medium text-[var(--sa-success)]">
                        Blueprint valid · Difficulty sum 100%
                      </p>
                    ) : (
                      <ul className="space-y-1 text-xs text-[var(--sa-danger)]">
                        {validationErrors.map((err) => (
                          <li key={err}>• {err}</li>
                        ))}
                      </ul>
                    )}
                    {feedback && (
                      <p className={`mt-1 text-xs font-medium ${feedback.kind === 'ok' ? 'text-[var(--sa-success)]' : 'text-[var(--sa-danger)]'}`}>
                        {feedback.text}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!user || validationErrors.length > 0 || saving}
                    onClick={() => void handleSave()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer whitespace-nowrap disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save draft'}</span>
                  </button>
                </div>
              </div>

              {savedBlueprints.length > 0 && (
                <div className="sa-card rounded-2xl overflow-hidden">
                  <div className="p-5 border-b border-[var(--sa-border)]">
                    <h3 className="font-display text-base font-semibold text-[var(--sa-text)]">
                      Saved Blueprints ({savedBlueprints.length})
                    </h3>
                  </div>
                  <div className="divide-y divide-[var(--sa-border)]">
                    {savedBlueprints.map((bp) => (
                      <div key={bp.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-[var(--sa-text)]">{bp.title}</div>
                          <div className="text-xs text-[var(--sa-text-muted)] mt-0.5 font-mono-tabular">
                            {bp.status} · {bp.durationMinutes} min · {bp.totalMarks} marks · Pass {bp.passingThresholdPercent}%
                          </div>
                        </div>
                        {bp.status === 'draft' && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(bp.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--sa-danger)] hover:bg-[var(--sa-danger-soft)] cursor-pointer self-start sm:self-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete draft</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {section === 'jobs' && (
            <EmptyState
              title="No active job postings"
              description="Company job posting creation and skill-weighted eligibility matching connect in Prompt 2."
            />
          )}

          {section === 'question-bank' && (
            <EmptyState
              title="No approved questions yet"
              description="Manual authoring, CSV/Excel import, and draft AI suggestions requiring employer review connect in Prompt 2."
            />
          )}

          {section === 'candidates' && (
            <EmptyState
              title="No anonymous candidates to evaluate"
              description="Candidate names, colleges, and contact details stay privacy-protected until after shortlisting and authorized reveal."
            />
          )}

          {section === 'shortlists' && (
            <EmptyState
              title="No shortlists created"
              description="Shortlists compare candidates on Assessment Results and Verified Work Evidence."
            />
          )}

          {section === 'reports' && (
            <EmptyState
              title="No Fairness Insights reports yet"
              description="Scoring consistency and blind vs. résumé baseline comparisons require completed cohort assessments."
            />
          )}

          {section === 'settings' && (
            <EmptyState
              title="Company profile verification pending"
              description="Verified company status is reviewed by administrators before publishing public job assessments."
            />
          )}
        </div>
      </div>
    </div>
  );
}
