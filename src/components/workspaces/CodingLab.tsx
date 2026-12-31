import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, History, Maximize2, Minimize2, Play, RotateCcw, Send, Terminal, XCircle } from 'lucide-react';
import { SUPPORTED_CODE_LANGUAGES, useDemo } from '../../context/DemoContext';
import { runCodeSafely, type CodeRunResult } from '../../services/intelligenceEngine';
import type { CodeLanguage } from '../../types/domain';
import { DemoBadge } from '../common/DemoBadge';

const DRAFT_STORAGE_PREFIX = 'skill_aegis_code_draft_v1:';

function getStarterCode(
  starterMap: Partial<Record<CodeLanguage, string>> | undefined,
  lang: CodeLanguage,
): string {
  return (
    starterMap?.[lang] ??
    (lang === 'sql'
      ? 'SELECT * FROM records;'
      : `// Write your ${lang.toUpperCase()} solution here\nfunction solve(input) {\n  return input;\n}`)
  );
}

export function CodingLab() {
  const { db, currentUser, logCodeRun } = useDemo();
  const codingQuestions = useMemo(
    () => db.questions.filter((q) => (q.type === 'coding' || q.type === 'sql') && q.approvalStatus !== 'archived'),
    [db.questions],
  );

  const [selectedId, setSelectedId] = useState(codingQuestions[0]?.id ?? '');
  const activeQ = codingQuestions.find((q) => q.id === selectedId) ?? codingQuestions[0];
  const [language, setLanguage] = useState<CodeLanguage>(activeQ?.type === 'sql' ? 'sql' : 'javascript');
  const [code, setCode] = useState<string>('');
  const [customInput, setCustomInput] = useState('');
  const [result, setResult] = useState<CodeRunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [submitBanner, setSubmitBanner] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  const draftKey = activeQ ? `${DRAFT_STORAGE_PREFIX}${activeQ.id}:${language}` : '';

  useEffect(() => {
    if (!activeQ) return;
    const defaultLang: CodeLanguage = activeQ.type === 'sql' ? 'sql' : language;
    if (activeQ.type === 'sql' && language !== 'sql') {
      setLanguage('sql');
    }
    const key = `${DRAFT_STORAGE_PREFIX}${activeQ.id}:${defaultLang}`;
    let restored: string | null = null;
    try {
      restored = window.localStorage.getItem(key);
    } catch {
      restored = null;
    }
    setCode(restored ?? getStarterCode(activeQ.starterCode, defaultLang));
    setDraftSaved(Boolean(restored));
    setResult(null);
    setSubmitBanner(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQ?.id, language]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (!draftKey) return;
    try {
      window.localStorage.setItem(draftKey, next);
      setDraftSaved(true);
    } catch {
      // Ignore quota errors
    }
  };

  const handleResetStarter = () => {
    if (!activeQ) return;
    const starter = getStarterCode(activeQ.starterCode, language);
    setCode(starter);
    setDraftSaved(false);
    try {
      if (draftKey) window.localStorage.removeItem(draftKey);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const handleRun = async (recordAsSubmit = false) => {
    if (!activeQ || !currentUser) return;
    setRunning(true);
    setSubmitBanner(null);
    const runRes = await runCodeSafely(
      language,
      code,
      activeQ.testCases ?? [],
      recordAsSubmit ? undefined : customInput,
      activeQ.keywords ?? [],
    );
    setResult(runRes);
    setRunning(false);
    logCodeRun({
      userId: currentUser.id,
      questionId: activeQ.id,
      language,
      code,
      customInput,
      executionMode: runRes.executionMode,
      passedCount: runRes.passedCount,
      totalCount: runRes.totalCount,
      outputSummary: `${runRes.passedCount}/${runRes.totalCount} passed`,
    });
    if (recordAsSubmit) {
      setSubmitBanner(
        `Saved run snapshot (${runRes.passedCount}/${runRes.totalCount} sample checks passed) using ${
          runRes.executionMode === 'isolated_js_worker' ? 'Isolated JS Worker' : 'Simulated Demo Execution'
        }.`,
      );
    }
  };

  const myRuns = db.codeRuns.filter((r) => r.userId === currentUser?.id).slice(0, 5);
  const langMeta = SUPPORTED_CODE_LANGUAGES.find((l) => l.id === language);

  if (!activeQ) {
    return (
      <div className="sa-card rounded-2xl p-8 text-center text-sm text-[var(--sa-text-secondary)]">
        No coding or SQL tasks available in the demo question bank.
      </div>
    );
  }

  return (
    <div className={`space-y-5 ${isFullscreen ? 'fixed inset-0 z-50 bg-[var(--sa-canvas)] p-4 sm:p-6 overflow-y-auto' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--sa-text)]">Coding & SQL Practice Lab</h2>
          <p className="text-xs text-[var(--sa-text-secondary)] mt-0.5">
            JavaScript executes safely in an isolated Web Worker (no DOM/network access). Other languages use clearly labeled simulated checks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface)] text-xs font-mono-tabular">
            <Clock className="w-3.5 h-3.5 text-[var(--sa-accent)]" />
            <span>{formatTimer(elapsedSec)}</span>
          </div>
          <DemoBadge
            label={langMeta?.realWorker ? 'Isolated JS Worker' : 'Simulated Demo Execution'}
            tone={langMeta?.realWorker ? 'success' : 'warning'}
          />
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            aria-label={isFullscreen ? 'Exit full screen editor' : 'Enter full screen editor'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface)] text-xs font-medium text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {/* Task Picker & Language */}
      <div className="sa-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
          <select
            value={activeQ.id}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Select coding task"
            className="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-xs font-medium text-[var(--sa-text)]"
          >
            {codingQuestions.map((q) => (
              <option key={q.id} value={q.id}>
                [{q.type.toUpperCase()}] {q.skill} — {q.subtopic} ({q.difficulty})
              </option>
            ))}
          </select>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as CodeLanguage)}
            aria-label="Select language"
            disabled={activeQ.type === 'sql'}
            className="px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-xs font-medium text-[var(--sa-text)] disabled:opacity-60"
          >
            {SUPPORTED_CODE_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label} {l.realWorker ? '(Worker)' : '(Simulated)'}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={running}
            onClick={() => void handleRun(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5 text-[var(--sa-accent)]" />
            <span>{running ? 'Running...' : 'Run'}</span>
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => void handleRun(true)}
            className="sa-cta-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Snapshot</span>
          </button>
        </div>
      </div>

      {submitBanner && (
        <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-[var(--sa-success-soft)] text-[var(--sa-success)]">
          {submitBanner}
        </div>
      )}

      {/* Split Pane IDE */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-5">
        {/* Statement & Sample Cases */}
        <div className="sa-card rounded-2xl p-5 space-y-4">
          <div>
            <div className="text-xs font-semibold text-[var(--sa-accent)]">
              {activeQ.skill} · {activeQ.subtopic} · {activeQ.marks} marks
            </div>
            <h3 className="mt-1 font-display text-base font-bold text-[var(--sa-text)]">Problem Statement</h3>
            <p className="mt-2 text-sm text-[var(--sa-text-secondary)] leading-relaxed">{activeQ.prompt}</p>
          </div>

          <div className="space-y-2 pt-3 border-t border-[var(--sa-border)]">
            <h4 className="text-xs font-semibold text-[var(--sa-text)]">Sample Cases (Public Demo Cases)</h4>
            {(activeQ.testCases ?? []).filter((tc) => tc.isSample).map((tc) => (
              <div key={tc.id} className="rounded-xl bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] p-3 text-xs space-y-1">
                <div className="font-medium text-[var(--sa-text)]">{tc.description}</div>
                <div className="font-mono-tabular text-[var(--sa-text-secondary)]">Input: {tc.input}</div>
                <div className="font-mono-tabular text-[var(--sa-success)]">Expected: {tc.expectedOutput}</div>
              </div>
            ))}
            <p className="text-[11px] text-[var(--sa-text-muted)]">
              Hidden test cases cannot be securely protected in a browser-only demo. Production uses server-side sandboxes.
            </p>
          </div>

          <label className="block space-y-1 pt-2 border-t border-[var(--sa-border)]">
            <span className="text-xs font-semibold text-[var(--sa-text)]">Custom Input (optional)</span>
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder={activeQ.sampleInput ?? 'e.g. [4, 2, 2, 7]'}
              className="w-full px-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface-subtle)] font-mono-tabular text-xs text-[var(--sa-text)]"
            />
          </label>
        </div>

        {/* Editor & Output */}
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden border border-[#1E3156] bg-[#07101F]">
            <div className="px-4 py-2.5 border-b border-[#1A2C4C] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9DB0CB]">
              <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                <Terminal className="w-3.5 h-3.5 text-[#3B9EFF]" />
                solution.{language === 'javascript' ? 'js' : language === 'python' ? 'py' : language}
              </span>
              <div className="flex items-center gap-3">
                {draftSaved && <span className="text-[11px] text-[#4ADE80]">Draft saved locally</span>}
                <button
                  type="button"
                  onClick={handleResetStarter}
                  className="inline-flex items-center gap-1 text-[11px] text-[#9DB0CB] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset starter
                </button>
              </div>
            </div>
            <textarea
              rows={isFullscreen ? 20 : 13}
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              aria-label="Code editor"
              className="w-full bg-[#07101F] text-[#F1F5F9] font-mono-tabular text-xs leading-6 p-4 focus:outline-none resize-y"
            />
          </div>

          {/* Output Panel */}
          <div className="sa-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-sm font-semibold text-[var(--sa-text)]">Execution Output</h4>
              {result && (
                <span className="font-mono-tabular text-xs font-bold text-[var(--sa-accent)]">
                  {result.passedCount}/{result.totalCount} checks passed
                </span>
              )}
            </div>
            {!result ? (
              <p className="text-xs text-[var(--sa-text-muted)]">Click Run or Submit Snapshot to evaluate your code.</p>
            ) : (
              <div className="space-y-2.5">
                <p className="text-[11px] text-[var(--sa-text-secondary)] bg-[var(--sa-surface-subtle)] border border-[var(--sa-border)] rounded-lg px-3 py-2">
                  {result.note}
                </p>
                {result.caseResults.map((cr) => (
                  <div
                    key={cr.testId}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs space-y-1 ${
                      cr.passed
                        ? 'border-[var(--sa-success)]/30 bg-[var(--sa-success-soft)]'
                        : 'border-[var(--sa-danger)]/30 bg-[var(--sa-danger-soft)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--sa-text)] inline-flex items-center gap-1.5">
                        {cr.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--sa-success)]" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-[var(--sa-danger)]" />
                        )}
                        <span>{cr.description}</span>
                      </span>
                      <span className="font-mono-tabular text-[11px]">{cr.passed ? 'PASS' : 'FAIL'}</span>
                    </div>
                    <div className="font-mono-tabular text-[11px] text-[var(--sa-text-secondary)]">
                      Output: {cr.actualOutput}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submission History */}
      {myRuns.length > 0 && (
        <div className="sa-card rounded-2xl p-5 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--sa-text)]">
            <History className="w-4 h-4 text-[var(--sa-accent)]" />
            <span>Recent Local Runs</span>
          </div>
          <div className="divide-y divide-[var(--sa-border)]">
            {myRuns.map((r) => (
              <div key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular font-semibold uppercase text-[var(--sa-accent)]">{r.language}</span>
                  <span className="text-[var(--sa-text-secondary)]">{r.outputSummary}</span>
                  <span className="text-[var(--sa-text-muted)]">· {r.executionMode === 'isolated_js_worker' ? 'JS Worker' : 'Simulated'}</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-[var(--sa-text-muted)]">
                  {new Date(r.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
