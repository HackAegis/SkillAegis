import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { runCodeSafely, selectNextAdaptiveQuestion } from '../../services/intelligenceEngine';
import type { CodeLanguage, DifficultyLevel } from '../../types/domain';
import type {
  AssessmentSubmission,
  DemoAssessment,
  DemoQuestion,
  InProgressAttempt,
  QuestionResponse,
} from '../../types/demo';
import { DemoBadge } from '../common/DemoBadge';

export function AssessmentRunner({
  assessment,
  attempt,
  onSubmitted,
  onExit,
}: {
  assessment: DemoAssessment;
  attempt: InProgressAttempt;
  onSubmitted: (submission: AssessmentSubmission) => void;
  onExit: () => void;
}) {
  const { db, saveAttemptResponse, recordAdaptiveStep, submitAttempt } = useDemo();
  const poolQuestions = useMemo(
    () =>
      assessment.questionIds
        .map((id) => db.questions.find((q) => q.id === id))
        .filter((q): q is DemoQuestion => Boolean(q)),
    [assessment.questionIds, db.questions],
  );
  const isAdaptive = (attempt.mode ?? assessment.mode) === 'adaptive';

  const questions = useMemo(() => {
    if (attempt.orderedQuestionIds && attempt.orderedQuestionIds.length > 0) {
      const mapped = attempt.orderedQuestionIds
        .map((id) => db.questions.find((q) => q.id === id))
        .filter((q): q is DemoQuestion => Boolean(q));
      if (mapped.length > 0) return mapped;
    }
    return poolQuestions;
  }, [attempt.orderedQuestionIds, db.questions, poolQuestions]);

  const [index, setIndex] = useState(Math.min(attempt.currentIndex, Math.max(0, questions.length - 1)));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.round((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000)),
  );
  const [runFeedback, setRunFeedback] = useState<string | null>(null);
  const [runningCode, setRunningCode] = useState(false);
  const [adaptiveReason, setAdaptiveReason] = useState<string | null>(
    isAdaptive ? 'Adaptive baseline started at medium difficulty. Next item adjusts based on your answer.' : null,
  );

  const currentQ = questions[index];
  const savedResp: QuestionResponse = currentQ
    ? attempt.responses[currentQ.id] ?? {
        questionId: currentQ.id,
        savedAt: new Date().toISOString(),
        codeLanguage: currentQ.type === 'sql' ? 'sql' : 'javascript',
        codeAnswer:
          currentQ.type === 'sql'
            ? currentQ.starterCode?.sql ?? ''
            : currentQ.starterCode?.javascript ?? '',
      }
    : { questionId: '', savedAt: new Date().toISOString() };

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = Math.max(0, Math.round((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(next);
      if (next === 0 && !submitting) {
        setSubmitting(true);
        const res = submitAttempt(attempt.attemptId);
        if (res) onSubmitted(res);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [attempt.attemptId, attempt.expiresAt, onSubmitted, submitAttempt, submitting]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const updateResp = (patch: Partial<QuestionResponse>, targetIdx = index) => {
    if (!currentQ) return;
    saveAttemptResponse(
      attempt.attemptId,
      {
        ...savedResp,
        ...patch,
        questionId: currentQ.id,
        savedAt: new Date().toISOString(),
      },
      targetIdx,
    );
  };

  const handleToggleMulti = (optIdx: number) => {
    const cur = new Set(savedResp.selectedIndices ?? []);
    if (cur.has(optIdx)) cur.delete(optIdx);
    else cur.add(optIdx);
    updateResp({ selectedIndices: Array.from(cur).sort((a, b) => a - b) });
  };

  const handleRunInline = async () => {
    if (!currentQ) return;
    setRunningCode(true);
    setRunFeedback(null);
    const lang: CodeLanguage = currentQ.type === 'sql' ? 'sql' : (savedResp.codeLanguage ?? 'javascript');
    const res = await runCodeSafely(
      lang,
      savedResp.codeAnswer ?? '',
      currentQ.testCases ?? [],
      currentQ.sampleInput,
      currentQ.keywords ?? [],
    );
    setRunningCode(false);
    setRunFeedback(
      `${res.executionMode === 'isolated_js_worker' ? 'Isolated JS Worker' : 'Simulated Demo Run'}: ${res.passedCount}/${res.totalCount} test check(s) passed. ${res.note}`,
    );
  };

  const isAnswerCorrectHint = (q: DemoQuestion, r: QuestionResponse): boolean => {
    if (q.type === 'mcq' || q.type === 'true_false') {
      return r.selectedIndex !== undefined && r.selectedIndex === q.correctOptionIndex;
    }
    if (q.type === 'multi_select') {
      const want = [...(q.correctOptionIndices ?? [])].sort().join(',');
      const got = [...(r.selectedIndices ?? [])].sort().join(',');
      return Boolean(want) && want === got;
    }
    const text = (r.textAnswer ?? r.codeAnswer ?? '').toLowerCase();
    const kws = q.keywords ?? [];
    if (kws.length === 0) return text.trim().length >= 25;
    const matched = kws.filter((k) => text.includes(k.toLowerCase())).length;
    return matched / kws.length >= 0.5;
  };

  const handleNext = () => {
    if (isAdaptive && index === questions.length - 1 && questions.length < poolQuestions.length) {
      const answeredIds = new Set(questions.map((q) => q.id));
      const { question: nextQ, reason } = selectNextAdaptiveQuestion(
        poolQuestions,
        answeredIds,
        currentQ ?? null,
        currentQ ? isAnswerCorrectHint(currentQ, savedResp) : null,
      );
      if (nextQ) {
        const nextOrder = [...questions.map((q) => q.id), nextQ.id];
        const nextTrace: DifficultyLevel[] = [
          ...(attempt.adaptiveDifficultyTrace ?? questions.map((q) => q.difficulty)),
          nextQ.difficulty,
        ];
        recordAdaptiveStep(attempt.attemptId, nextOrder, nextTrace);
        setAdaptiveReason(reason);
        setIndex(nextOrder.length - 1);
        setRunFeedback(null);
        return;
      }
    }
    const next = Math.min(questions.length - 1, index + 1);
    setIndex(next);
    setRunFeedback(null);
  };

  const handleFinalSubmit = () => {
    if (submitting) return;
    setSubmitting(true);
    const result = submitAttempt(attempt.attemptId);
    if (result) onSubmitted(result);
    else setSubmitting(false);
  };

  const answeredCount = questions.filter((q) => {
    const r = attempt.responses[q.id];
    if (!r) return false;
    if (q.type === 'mcq' || q.type === 'true_false') return r.selectedIndex !== undefined;
    if (q.type === 'multi_select') return (r.selectedIndices?.length ?? 0) > 0;
    if (q.type === 'coding' || q.type === 'sql') return Boolean((r.codeAnswer ?? '').trim());
    return Boolean((r.textAnswer ?? '').trim());
  }).length;

  const markedCount = questions.filter((q) => attempt.responses[q.id]?.markedForReview).length;

  if (!currentQ) {
    return (
      <div className="sa-card rounded-2xl p-8 text-center">
        <p className="text-sm text-[var(--sa-text-secondary)]">No questions found in this assessment.</p>
        <button type="button" onClick={onExit} className="mt-4 px-4 py-2 rounded-lg bg-[var(--sa-accent)] text-white text-xs font-semibold cursor-pointer">
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12">
      {/* Top Assessment Bar */}
      <div className="sa-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--sa-text)] truncate">
              {assessment.title}
            </h2>
            <DemoBadge label="Autosaved locally" tone="success" />
            {isAdaptive && <DemoBadge label="Adaptive (Rule-Based)" tone="info" />}
            {!isAdaptive && assessment.randomizeOrder && <DemoBadge label="Shuffled Order" tone="neutral" />}
          </div>
          <p className="mt-0.5 text-xs text-[var(--sa-text-muted)]">
            {answeredCount}/{isAdaptive ? poolQuestions.length : questions.length} answered · {markedCount} marked for review · Pass mark {assessment.passingScorePercent}%
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono-tabular text-sm font-bold border ${
              secondsLeft < 180
                ? 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)] border-[var(--sa-danger)]/30'
                : 'bg-[var(--sa-surface-muted)] text-[var(--sa-text)] border-[var(--sa-border)]'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTime(secondsLeft)}</span>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="px-3 py-2 rounded-xl text-xs font-medium border border-[var(--sa-border-strong)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer"
          >
            Pause & Exit
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={submitting}
            className="sa-cta-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-5">
        {/* Question Card */}
        <div className="sa-card rounded-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--sa-border)]">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-tabular font-bold text-[var(--sa-accent)]">
                Question {index + 1} of {questions.length}
              </span>
              <span className="text-[var(--sa-text-muted)]">·</span>
              <span className="font-medium text-[var(--sa-text)]">{currentQ.skill}</span>
              <span className="text-[var(--sa-text-muted)]">·</span>
              <span className="capitalize text-[var(--sa-text-secondary)]">{currentQ.type.replace('_', ' ')}</span>
              <span className="text-[var(--sa-text-muted)]">·</span>
              <span className="font-mono-tabular text-[var(--sa-text-secondary)]">{currentQ.marks} marks</span>
            </div>
            <button
              type="button"
              onClick={() => updateResp({ markedForReview: !savedResp.markedForReview })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                savedResp.markedForReview
                  ? 'bg-[var(--sa-warning-soft)] text-[var(--sa-warning)] border-[var(--sa-warning)]/30'
                  : 'border-[var(--sa-border)] text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-muted)]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{savedResp.markedForReview ? 'Marked' : 'Mark for review'}</span>
            </button>
          </div>

          {isAdaptive && adaptiveReason && (
            <div className="rounded-xl border border-[var(--sa-accent)]/25 bg-[var(--sa-accent-soft)] px-3.5 py-2.5 text-[11px] text-[var(--sa-text)] flex flex-wrap items-center justify-between gap-2">
              <span>{adaptiveReason}</span>
              <span className="font-mono-tabular uppercase font-semibold text-[var(--sa-accent)]">
                Trace: {(attempt.adaptiveDifficultyTrace ?? questions.map((q) => q.difficulty)).join(' → ')}
              </span>
            </div>
          )}

          <p className="text-sm sm:text-[15px] font-medium text-[var(--sa-text)] leading-relaxed whitespace-pre-wrap">
            {currentQ.prompt}
          </p>

          {/* Answer Input Area */}
          {(currentQ.type === 'mcq' || currentQ.type === 'true_false') && (
            <div className="space-y-2.5">
              {(currentQ.options ?? []).map((opt, optIdx) => {
                const selected = savedResp.selectedIndex === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => updateResp({ selectedIndex: optIdx })}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors cursor-pointer flex items-start gap-3 ${
                      selected
                        ? 'border-[var(--sa-accent)] bg-[var(--sa-accent-soft)] text-[var(--sa-text)] font-medium'
                        : 'border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] text-[var(--sa-text-secondary)] hover:border-[var(--sa-border-strong)]'
                    }`}
                  >
                    <span className="font-mono-tabular text-xs font-bold text-[var(--sa-accent)] mt-0.5 shrink-0">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQ.type === 'multi_select' && (
            <div className="space-y-2.5">
              <p className="text-xs text-[var(--sa-text-muted)]">Select all options that apply.</p>
              {(currentQ.options ?? []).map((opt, optIdx) => {
                const selected = (savedResp.selectedIndices ?? []).includes(optIdx);
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleToggleMulti(optIdx)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors cursor-pointer flex items-start gap-3 ${
                      selected
                        ? 'border-[var(--sa-accent)] bg-[var(--sa-accent-soft)] text-[var(--sa-text)] font-medium'
                        : 'border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] text-[var(--sa-text-secondary)] hover:border-[var(--sa-border-strong)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      readOnly
                      className="mt-1 accent-[var(--sa-accent)] pointer-events-none"
                    />
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {(currentQ.type === 'short_answer' || currentQ.type === 'debugging' || currentQ.type === 'scenario') && (
            <div className="space-y-2">
              <DemoBadge label="Provisional rubric scoring (keyword-based, human reviewable)" tone="info" />
              <textarea
                rows={6}
                value={savedResp.textAnswer ?? ''}
                onChange={(e) => updateResp({ textAnswer: e.target.value })}
                placeholder="Write a structured, concise explanation detailing your reasoning and edge cases..."
                className="w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface-subtle)] px-4 py-3 text-sm text-[var(--sa-text)] leading-relaxed"
              />
            </div>
          )}

          {(currentQ.type === 'coding' || currentQ.type === 'sql') && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <DemoBadge
                  label={currentQ.type === 'sql' ? 'Simulated SQL Demo Check' : 'Isolated JS Worker / Demo Run'}
                  tone={currentQ.type === 'sql' ? 'warning' : 'success'}
                />
                <button
                  type="button"
                  onClick={() => void handleRunInline()}
                  disabled={runningCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--sa-surface-muted)] text-[var(--sa-accent)] hover:bg-[var(--sa-accent-soft)] cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{runningCode ? 'Running...' : 'Run Sample Check'}</span>
                </button>
              </div>
              {currentQ.sampleInput && (
                <div className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-[var(--sa-text)]">Sample Input:</span>{' '}
                  <code className="font-mono-tabular text-[var(--sa-text-secondary)]">{currentQ.sampleInput}</code>
                  {currentQ.sampleOutput && (
                    <>
                      <span className="mx-2 text-[var(--sa-text-muted)]">|</span>
                      <span className="font-semibold text-[var(--sa-text)]">Expected:</span>{' '}
                      <code className="font-mono-tabular text-[var(--sa-success)]">{currentQ.sampleOutput}</code>
                    </>
                  )}
                </div>
              )}
              <textarea
                rows={9}
                value={savedResp.codeAnswer ?? ''}
                onChange={(e) => updateResp({ codeAnswer: e.target.value })}
                spellCheck={false}
                className="w-full rounded-xl border border-[var(--sa-border-strong)] bg-[#0A1426] text-[#F1F5F9] font-mono-tabular text-xs leading-relaxed px-4 py-3"
              />
              {runFeedback && (
                <div className="rounded-xl px-3.5 py-2.5 text-xs bg-[var(--sa-accent-soft)] text-[var(--sa-text)] border border-[var(--sa-accent)]/20">
                  {runFeedback}
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--sa-border)]">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => {
                const next = Math.max(0, index - 1);
                setIndex(next);
                setRunFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--sa-border-strong)] text-[var(--sa-text)] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            {index < (isAdaptive ? poolQuestions.length : questions.length) - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer"
              >
                <span>{isAdaptive && index === questions.length - 1 ? 'Next Adaptive Task' : 'Next Task'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-success)] text-white cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Review & Submit</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <aside className="sa-card rounded-2xl p-5 space-y-4 h-fit">
          <h3 className="font-display text-sm font-semibold text-[var(--sa-text)]">Question Palette</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, qIdx) => {
              const r = attempt.responses[q.id];
              const isAns =
                Boolean(r) &&
                ((q.type === 'mcq' || q.type === 'true_false')
                  ? r.selectedIndex !== undefined
                  : q.type === 'multi_select'
                    ? (r.selectedIndices?.length ?? 0) > 0
                    : q.type === 'coding' || q.type === 'sql'
                      ? Boolean((r.codeAnswer ?? '').trim())
                      : Boolean((r.textAnswer ?? '').trim()));
              const isMarked = Boolean(r?.markedForReview);
              const active = qIdx === index;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => { setIndex(qIdx); setRunFeedback(null); }}
                  className={`h-9 rounded-lg font-mono-tabular text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--sa-accent)] text-white border-[var(--sa-accent)]'
                      : isMarked
                        ? 'bg-[var(--sa-warning-soft)] text-[var(--sa-warning)] border-[var(--sa-warning)]/40'
                        : isAns
                          ? 'bg-[var(--sa-success-soft)] text-[var(--sa-success)] border-[var(--sa-success)]/35'
                          : 'bg-[var(--sa-surface-subtle)] text-[var(--sa-text-secondary)] border-[var(--sa-border)]'
                  }`}
                >
                  {qIdx + 1}
                </button>
              );
            })}
          </div>
          <div className="text-[11px] text-[var(--sa-text-muted)] space-y-1 pt-2 border-t border-[var(--sa-border)]">
            <div className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[var(--sa-success)]" /><span>WorkDNA logs save checkpoints automatically.</span></div>
            <p>Refreshing this page preserves your in-progress attempt and remaining timer.</p>
            {isAdaptive && (
              <p className="text-[var(--sa-warning)]">
                Adaptive scores are indicative and not strictly identical to fixed-form tests.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="sa-card rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--sa-text)]">Submit assessment?</h3>
            <p className="text-xs text-[var(--sa-text-secondary)] leading-relaxed">
              You have answered <span className="font-semibold text-[var(--sa-text)]">{answeredCount} of {questions.length}</span> questions
              {markedCount > 0 ? ` (${markedCount} marked for review)` : ''}. Once submitted, your responses are evaluated deterministically and saved to your WorkDNA timeline.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium border border-[var(--sa-border-strong)] text-[var(--sa-text)] cursor-pointer"
              >
                Keep working
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] text-white cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Evaluating...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
