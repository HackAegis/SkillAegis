import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { getRoleLabel, useDemo } from '../../context/DemoContext';
import { calculateFairScore } from '../../services/intelligenceEngine';
import type { EvidenceReviewStatus } from '../../types/demo';
import type { CSSProperties } from 'react';
import { AuthenticityBadge, DemoBadge } from '../common/DemoBadge';
import {
  WorkspaceAmbientBg,
  WorkspaceHeroBanner,
} from '../common/WorkspaceShell';

export function ReviewerWorkspace() {
  const { db, resolveReviewCase, reviewProjectEvidence } = useDemo();
  const [selectedCaseId, setSelectedCaseId] = useState(db.reviewCases[0]?.id ?? '');
  const activeCase = db.reviewCases.find((c) => c.id === selectedCaseId) ?? db.reviewCases[0];
  const submission = activeCase ? db.submissions.find((s) => s.id === activeCase.submissionId) : undefined;
  const rubric = db.rubrics[0];

  const [criterionScores, setCriterionScores] = useState<Record<string, number>>({});
  const [decisionNote, setDecisionNote] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [projectFeedbackDraft, setProjectFeedbackDraft] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!submission) return;
    const init: Record<string, number> = {};
    for (const c of submission.fairScore.criterionScores) {
      init[c.criterionId] = c.scorePercent;
    }
    setCriterionScores(init);
    setDecisionNote(activeCase?.decisionNote ?? '');
    setAdjustmentReason('');
  }, [activeCase?.id, activeCase?.decisionNote, submission]);

  const previewFairScore =
    submission && rubric
      ? calculateFairScore(rubric, criterionScores, submission.originalScorePercent)
      : null;

  const caseEvents = submission
    ? db.workDNAEvents.filter((e) => e.submissionId === submission.id || e.userId === submission.userId).slice(0, 12)
    : [];
  const defenseAttempts = submission
    ? db.skillDefenseAttempts.filter((d) => d.submissionId === submission.id)
    : [];
  const candidateProfile = submission
    ? db.profiles.find((p) => p.userId === submission.userId)
    : undefined;

  return (
    <div className="relative">
      <WorkspaceAmbientBg role="reviewer" />
      <div className="relative z-10 space-y-6 pb-16">
      <WorkspaceHeroBanner
        role="reviewer"
        eyebrow="Audit Panel · Blind Evaluation"
        title="Blind Evidence Reviewer Workspace"
        subtitle="Candidate names, colleges, and CGPA stay hidden here. Original automated scores are preserved whenever a reviewer adjusts FairScore."
        ribbonLabel="Audit Panel"
        badges={<DemoBadge label="Human Review Demo" tone="info" />}
      />

      {banner && (
        <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-[var(--sa-success-soft)] text-[var(--sa-success)]">
          {banner}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5">
        {/* Case Queue */}
        <div
          style={{ '--sa-card-glow': 'rgba(251, 59, 102, 0.2)' } as CSSProperties}
          className="sa-card-pattern relative overflow-hidden rounded-2xl p-4 space-y-2.5 h-fit"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
            style={{ background: 'linear-gradient(90deg, transparent, #FB3B66, transparent)' }}
          />
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-sm font-bold text-[var(--sa-text)]">Assigned Cases ({db.reviewCases.length})</h2>
          </div>
          {db.reviewCases.length === 0 ? (
            <p className="text-xs text-[var(--sa-text-muted)] p-2">No cases currently in queue.</p>
          ) : (
            db.reviewCases.map((rc) => {
              const active = rc.id === activeCase?.id;
              const sub = db.submissions.find((s) => s.id === rc.submissionId);
              return (
                <button
                  key={rc.id}
                  type="button"
                  onClick={() => setSelectedCaseId(rc.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
                    active
                      ? 'border-rose-500/45 bg-rose-500/10 shadow-sm'
                      : 'border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] hover:border-[var(--sa-border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-tabular font-bold text-rose-600 dark:text-rose-400">{rc.anonymousRef}</span>
                    <DemoBadge label={rc.status} tone={rc.status === 'resolved' ? 'success' : 'warning'} />
                  </div>
                  <div className="text-[11px] font-medium text-[var(--sa-text)]">{getRoleLabel(rc.roleId)}</div>
                  <div className="text-[11px] text-[var(--sa-text-muted)] capitalize">
                    {rc.reason.replace('_', ' ')} · Score {sub?.scorePercent ?? '—'}%
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Inspection Detail */}
        {!activeCase || !submission || !previewFairScore ? (
          <div className="sa-card-pattern rounded-2xl p-8 text-center text-xs text-[var(--sa-text-secondary)]">
            Select a review case from the left queue to inspect WorkDNA evidence and FairScore criteria.
          </div>
        ) : (
          <div className="space-y-5 min-w-0">
            <div
              style={{ '--sa-card-glow': 'rgba(251, 59, 102, 0.18)' } as CSSProperties}
              className="sa-card-pattern relative overflow-hidden rounded-2xl p-6 space-y-4"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, transparent, #FB3B66, transparent)' }}
              />
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--sa-border)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-lg font-bold text-rose-600 dark:text-rose-400">{activeCase.anonymousRef}</span>
                    <AuthenticityBadge status={submission.authenticityStatus} />
                  </div>
                  <div className="text-xs text-[var(--sa-text-secondary)] mt-1">
                    {submission.assessmentTitle} · Original Automated Score:{' '}
                    <strong className="font-mono-tabular text-[var(--sa-text)]">{submission.originalScorePercent}%</strong>
                    {submission.fairScore.adjustedByReviewer && (
                      <span className="ml-2 text-[var(--sa-accent)]">
                        (Adjusted to {submission.scorePercent}%)
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-tabular text-2xl font-bold text-[var(--sa-accent)]">{previewFairScore.totalPercent}%</div>
                  <div className="text-[11px] text-[var(--sa-text-muted)]">Live Weighted FairScore</div>
                </div>
              </div>

              {submission.appealReason && (
                <div className="rounded-xl bg-[var(--sa-warning-soft)] p-3.5 text-xs text-[var(--sa-text)]">
                  <strong>Candidate Appeal:</strong> {submission.appealReason}
                </div>
              )}

              {submission.assessmentSnapshot && (
                <div className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] px-3.5 py-2.5 text-[11px] text-[var(--sa-text-secondary)]">
                  <strong>Assessment Snapshot:</strong> v{submission.assessmentSnapshot.version} · {submission.assessmentSnapshot.mode} · {submission.assessmentSnapshot.rubricName} — {submission.assessmentSnapshot.comparabilityNote}
                </div>
              )}

              {/* Authenticity Rule Notes */}
              <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-4 space-y-1.5 text-xs">
                <div className="font-semibold text-[var(--sa-text)] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--sa-accent)]" />
                  <span>Rule-based Authenticity Indicators (Not Misconduct Verdicts)</span>
                </div>
                {submission.authenticityNotes.map((n, i) => (
                  <p key={i} className="text-[var(--sa-text-secondary)]">• {n}</p>
                ))}
              </div>

              {/* Configurable 6-Criterion FairScore Calculator */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--sa-text-muted)]">
                  FairScore Weighted Rubric Review
                </h3>
                <div className="space-y-3">
                  {rubric.criteria.map((c) => (
                    <div key={c.id} className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)_52px] items-center gap-2 text-xs">
                      <div>
                        <div className="font-medium text-[var(--sa-text)]">{c.label}</div>
                        <div className="text-[10px] text-[var(--sa-text-muted)]">Weight: {c.weightPercent}%</div>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={criterionScores[c.id] ?? 0}
                        onChange={(e) =>
                          setCriterionScores((prev) => ({ ...prev, [c.id]: Number(e.target.value) }))
                        }
                        className="accent-[var(--sa-accent)] cursor-pointer"
                      />
                      <span className="font-mono-tabular font-bold text-right text-[var(--sa-text)]">
                        {criterionScores[c.id] ?? 0}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Decision Controls */}
              <div className="pt-4 border-t border-[var(--sa-border)] space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-semibold text-[var(--sa-text)]">Reviewer Notes (required)</span>
                  <textarea
                    rows={2}
                    value={decisionNote}
                    onChange={(e) => setDecisionNote(e.target.value)}
                    placeholder="Record evidence observations supporting your review decision..."
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-[var(--sa-text)]">Reason for Score Adjustment (required only if adjusting score)</span>
                  <input
                    value={adjustmentReason}
                    onChange={(e) => setAdjustmentReason(e.target.value)}
                    placeholder="e.g., Awarded partial credit after inspecting explanation quality"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!decisionNote.trim()) return setBanner('Enter reviewer notes before finalizing.');
                      resolveReviewCase({
                        caseId: activeCase.id,
                        decision: 'upheld',
                        decisionNote: decisionNote.trim(),
                      });
                      setBanner(`Upheld original score (${submission.originalScorePercent}%) for ${activeCase.anonymousRef}.`);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-[var(--sa-success)] text-white cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Uphold Original Score</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!decisionNote.trim() || !adjustmentReason.trim()) {
                        return setBanner('Both reviewer notes and adjustment reason are required to modify FairScore.');
                      }
                      resolveReviewCase({
                        caseId: activeCase.id,
                        decision: 'score_adjusted',
                        decisionNote: decisionNote.trim(),
                        adjustedCriterionScores: criterionScores,
                        adjustmentReason: adjustmentReason.trim(),
                      });
                      setBanner(`Adjusted FairScore to ${previewFairScore.totalPercent}% (original ${submission.originalScorePercent}% preserved).`);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    <span>Apply FairScore Adjustment</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resolveReviewCase({
                        caseId: activeCase.id,
                        decision: 'retest_requested',
                        decisionNote: decisionNote.trim() || 'Requested supervised retest / defense.',
                      });
                      setBanner(`Requested retest for ${activeCase.anonymousRef}.`);
                    }}
                    className="px-4 py-2 rounded-xl font-medium border border-[var(--sa-border-strong)] cursor-pointer"
                  >
                    Request Retest
                  </button>
                </div>
              </div>
            </div>

            {/* Skill Defense Responses */}
            {defenseAttempts.length > 0 && (
              <div className="sa-card rounded-2xl p-5 space-y-3 text-xs">
                <h3 className="font-display text-sm font-bold text-[var(--sa-text)]">Skill Defense Responses</h3>
                {defenseAttempts.map((d) => (
                  <div key={d.id} className="space-y-2">
                    {d.answers.map((a) => (
                      <div key={a.questionId} className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-3 space-y-1.5">
                        <div className="font-semibold text-[var(--sa-text)]">{a.prompt}</div>
                        <p className="text-[var(--sa-text-secondary)]">"{a.response}"</p>
                        <div className="text-[var(--sa-accent)]">Provisional: {a.provisionalScore}% — {a.feedback}</div>
                        {a.criterionBreakdown && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1">
                            <span className="text-[var(--sa-text-muted)]">Conceptual: <strong className="text-[var(--sa-text)] font-mono-tabular">{a.criterionBreakdown.conceptualUnderstanding}%</strong></span>
                            <span className="text-[var(--sa-text-muted)]">Logical: <strong className="text-[var(--sa-text)] font-mono-tabular">{a.criterionBreakdown.logicalConsistency}%</strong></span>
                            <span className="text-[var(--sa-text-muted)]">Technical: <strong className="text-[var(--sa-text)] font-mono-tabular">{a.criterionBreakdown.technicalCorrectness}%</strong></span>
                            <span className="text-[var(--sa-text-muted)]">Trade-offs: <strong className="text-[var(--sa-text)] font-mono-tabular">{a.criterionBreakdown.tradeoffs}%</strong></span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Project Evidence Review (Blind: hides name/college) */}
            {candidateProfile && candidateProfile.projects.length > 0 && (
              <div className="sa-card rounded-2xl p-5 space-y-3 text-xs">
                <h3 className="font-display text-sm font-bold text-[var(--sa-text)]">
                  Candidate Project Evidence Review ({activeCase.anonymousRef})
                </h3>
                <div className="space-y-3">
                  {candidateProfile.projects.map((proj) => {
                    const currentStatus: EvidenceReviewStatus = proj.evidenceStatus ?? 'candidate_provided';
                    const draftFb = projectFeedbackDraft[proj.id] ?? proj.reviewerFeedback ?? '';
                    return (
                      <div key={proj.id} className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--sa-text)]">{proj.title}</span>
                          <DemoBadge label={currentStatus.replace(/_/g, ' ')} tone={currentStatus === 'reviewed' ? 'success' : currentStatus === 'needs_more_evidence' ? 'warning' : 'info'} />
                        </div>
                        <p className="text-[var(--sa-text-secondary)]">{proj.summary}</p>
                        {proj.contribution && <p className="text-[var(--sa-text-muted)]"><strong>Contribution:</strong> {proj.contribution}</p>}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            value={draftFb}
                            onChange={(e) => setProjectFeedbackDraft((prev) => ({ ...prev, [proj.id]: e.target.value }))}
                            placeholder="Reviewer feedback (visible to candidate)..."
                            className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              reviewProjectEvidence(candidateProfile.userId, proj.id, 'reviewed', draftFb || 'Verified scope and technical trade-offs.');
                              setBanner(`Marked project "${proj.title}" as reviewed.`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg font-semibold bg-[var(--sa-success-soft)] text-[var(--sa-success)] cursor-pointer"
                          >
                            Mark Reviewed
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              reviewProjectEvidence(candidateProfile.userId, proj.id, 'needs_more_evidence', draftFb || 'Please add measurable outcome or repo link.');
                              setBanner(`Requested more evidence for "${proj.title}".`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg font-semibold bg-[var(--sa-warning-soft)] text-[var(--sa-warning)] cursor-pointer"
                          >
                            Needs Evidence
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* WorkDNA Timeline */}
            <div className="sa-card-pattern rounded-2xl p-5 space-y-3 text-xs">
              <h3 className="font-display text-sm font-bold text-[var(--sa-text)]">WorkDNA Event Timeline</h3>
              <div className="divide-y divide-[var(--sa-border)]">
                {caseEvents.map((ev) => (
                  <div key={ev.id} className="py-2 flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-mono-tabular font-semibold text-rose-600 dark:text-rose-400">{ev.type.replace(/_/g, ' ')}</span>
                      <span className="ml-2 text-[var(--sa-text-secondary)]">{ev.detail}</span>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[var(--sa-text-muted)]">{new Date(ev.timestamp).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
