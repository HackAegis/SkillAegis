import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react';
import { CHECKLIST_MODULES } from '../../data/checklistData';
import type {
  ChecklistPhase,
  ChecklistPriority,
  ChecklistStatePayload,
  ChecklistStatus,
  ChecklistTask,
} from '../../types/domain';
import { ProgressBar } from '../common/FoundationUI';

const ALL_STATUSES: ChecklistStatus[] = [
  'COMPLETED',
  'IN PROGRESS',
  'NOT STARTED',
  'BLOCKED',
  'DEFERRED',
];

const ALL_PRIORITIES: ChecklistPriority[] = ['P0', 'P1', 'P2', 'P3'];
const ALL_PHASES: ChecklistPhase[] = ['Phase 1', 'Phase 2', 'Phase 3'];

const STATUS_COLOR: Record<ChecklistStatus, string> = {
  COMPLETED: 'text-[var(--sa-success)]',
  'IN PROGRESS': 'text-[var(--sa-accent)]',
  'NOT STARTED': 'text-[var(--sa-text-muted)]',
  BLOCKED: 'text-[var(--sa-danger)]',
  DEFERRED: 'text-[var(--sa-warning)]',
};

export function ChecklistView({
  tasks,
  lastSavedAt,
  onUpdateTask,
  onImportTasks,
  onReset,
}: {
  tasks: ChecklistTask[];
  lastSavedAt: string;
  onUpdateTask: (id: string, patch: Partial<ChecklistTask>) => void;
  onImportTasks: (incoming: ChecklistTask[]) => void;
  onReset: () => void;
}) {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [phaseFilter, setPhaseFilter] = useState<string>('ALL');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    'Product Foundation': true,
    Architecture: true,
    'Authentication and Security': true,
  });
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});
  const [showResetModal, setShowResetModal] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
    const inProgress = tasks.filter((t) => t.status === 'IN PROGRESS').length;
    const blocked = tasks.filter((t) => t.status === 'BLOCKED').length;
    const pending = tasks.filter((t) => t.status === 'NOT STARTED' || t.status === 'DEFERRED').length;
    const overallPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byPhase = ALL_PHASES.map((phase) => {
      const pTasks = tasks.filter((t) => t.phase === phase);
      const pDone = pTasks.filter((t) => t.status === 'COMPLETED').length;
      return {
        phase,
        total: pTasks.length,
        done: pDone,
        pct: pTasks.length > 0 ? Math.round((pDone / pTasks.length) * 100) : 0,
      };
    });

    return { total, completed, inProgress, blocked, pending, overallPct, byPhase };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (moduleFilter !== 'ALL' && t.module !== moduleFilter) return false;
      if (statusFilter === 'PENDING') {
        if (t.status !== 'NOT STARTED' && t.status !== 'DEFERRED') return false;
      } else if (statusFilter !== 'ALL' && t.status !== statusFilter) {
        return false;
      }
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (phaseFilter !== 'ALL' && t.phase !== phaseFilter) return false;
      if (q) {
        const hay = `${t.id} ${t.module} ${t.feature} ${t.subfeature} ${t.description} ${t.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, search, moduleFilter, statusFilter, priorityFilter, phaseFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, ChecklistTask[]>();
    for (const m of CHECKLIST_MODULES) {
      const items = filteredTasks.filter((t) => t.module === m);
      if (items.length > 0) map.set(m, items);
    }
    return map;
  }, [filteredTasks]);

  const handleExport = () => {
    const payload: ChecklistStatePayload = {
      schemaVersion: 1,
      projectName: 'Skill-Aegis',
      lastSavedAt: new Date().toISOString(),
      tasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skill-aegis-checklist-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ kind: 'ok', text: 'Checklist exported as JSON.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ChecklistStatePayload>;
      if (
        !parsed ||
        !Array.isArray(parsed.tasks) ||
        parsed.tasks.length === 0 ||
        !parsed.tasks.every(
          (item) =>
            typeof item?.id === 'string' &&
            typeof item?.module === 'string' &&
            ALL_STATUSES.includes(item?.status) &&
            ALL_PRIORITIES.includes(item?.priority),
        )
      ) {
        setFeedback({ kind: 'err', text: 'Invalid checklist JSON schema. Existing progress was preserved.' });
        return;
      }
      onImportTasks(parsed.tasks as ChecklistTask[]);
      setFeedback({ kind: 'ok', text: `Imported ${parsed.tasks.length} validated tasks.` });
    } catch {
      setFeedback({ kind: 'err', text: 'Could not parse JSON file. Existing progress was preserved.' });
    } finally {
      e.target.value = '';
    }
  };

  const toggleAllModules = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    for (const m of CHECKLIST_MODULES) next[m] = expand;
    setExpandedModules(next);
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">
            Master Development Checklist
          </h1>
          <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
            Synced via localStorage with standalone{' '}
            <a
              href="/Checklist.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--sa-accent)] hover:underline inline-flex items-center gap-1"
            >
              <span>Checklist.html</span>
              <ExternalLink className="w-3 h-3" />
            </a>{' '}
            · Last saved: <span className="font-mono-tabular">{new Date(lastSavedAt).toLocaleString()}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[var(--sa-border-strong)] text-[var(--sa-danger)] hover:bg-[var(--sa-danger-soft)] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
            feedback.kind === 'ok'
              ? 'bg-[var(--sa-success-soft)] text-[var(--sa-success)]'
              : 'bg-[var(--sa-danger-soft)] text-[var(--sa-danger)]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Live Computed Summary */}
      <div className="sa-card rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          <div>
            <div className="text-xs text-[var(--sa-text-muted)]">Total Tasks</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-text)]">{stats.total}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--sa-text-muted)]">Completed</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-success)]">{stats.completed}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--sa-text-muted)]">In Progress</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-accent)]">{stats.inProgress}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--sa-text-muted)]">Pending</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-text)]">{stats.pending}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--sa-text-muted)]">Blocked</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-danger)]">{stats.blocked}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--sa-text-muted)]">Completion</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--sa-accent)]">{stats.overallPct}%</div>
          </div>
        </div>

        <ProgressBar value={stats.overallPct} label="Overall project completion (computed from task states)" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[var(--sa-border)]">
          {stats.byPhase.map((p) => (
            <div key={p.phase}>
              <ProgressBar
                value={p.pct}
                label={`${p.phase} (${p.done}/${p.total} tasks)`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Filters & Quick Status Tabs */}
      <div className="sa-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--sa-surface-muted)] w-fit max-w-full overflow-x-auto">
          {[
            { id: 'ALL', label: `All (${stats.total})` },
            { id: 'PENDING', label: `Pending (${stats.pending})` },
            { id: 'IN PROGRESS', label: `In Progress (${stats.inProgress})` },
            { id: 'COMPLETED', label: `Completed (${stats.completed})` },
            { id: 'BLOCKED', label: `Blocked (${stats.blocked})` },
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm'
                    : 'text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[var(--sa-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search task ID, feature, notes..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] text-sm text-[var(--sa-text)]"
            />
          </div>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-xs text-[var(--sa-text)]"
          >
            <option value="ALL">All modules (29)</option>
            {CHECKLIST_MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-xs text-[var(--sa-text)]"
          >
            <option value="ALL">All priorities</option>
            {ALL_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            className="rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-xs text-[var(--sa-text)]"
          >
            <option value="ALL">All phases</option>
            {ALL_PHASES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--sa-text-muted)]">
          <span className="tabular-nums">Showing {filteredTasks.length} of {tasks.length} tasks</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggleAllModules(true)}
              className="hover:text-[var(--sa-accent)] cursor-pointer"
            >
              Expand all
            </button>
            <button
              type="button"
              onClick={() => toggleAllModules(false)}
              className="hover:text-[var(--sa-accent)] cursor-pointer"
            >
              Collapse all
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Modules */}
      <div className="space-y-3">
        {Array.from(grouped.entries()).map(([moduleName, moduleTasks]) => {
          const allInMod = tasks.filter((t) => t.module === moduleName);
          const doneInMod = allInMod.filter((t) => t.status === 'COMPLETED').length;
          const pct = allInMod.length > 0 ? Math.round((doneInMod / allInMod.length) * 100) : 0;
          const isOpen = expandedModules[moduleName] ?? false;

          return (
            <div key={moduleName} className="sa-card rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setExpandedModules((prev) => ({ ...prev, [moduleName]: !isOpen }))
                }
                className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[var(--sa-surface-subtle)] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-[var(--sa-text-muted)] shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[var(--sa-text-muted)] shrink-0" />
                  )}
                  <span className="font-display text-sm font-semibold text-[var(--sa-text)] truncate">
                    {moduleName}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden sm:inline font-mono-tabular text-xs text-[var(--sa-text-muted)]">
                    {doneInMod}/{allInMod.length} completed
                  </span>
                  <div className="w-20">
                    <ProgressBar value={pct} />
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--sa-text)] w-9 text-right">
                    {pct}%
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="divide-y divide-[var(--sa-border)] border-t border-[var(--sa-border)]">
                  {moduleTasks.map((task) => {
                    const detailOpen = expandedTasks[task.id] ?? false;
                    return (
                      <div key={task.id} className="px-5 py-4 space-y-3">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={task.status === 'COMPLETED'}
                              onChange={(e) =>
                                onUpdateTask(task.id, {
                                  status: e.target.checked ? 'COMPLETED' : 'NOT STARTED',
                                })
                              }
                              aria-label={`Mark ${task.id} completed`}
                              className="mt-1 w-4 h-4 accent-[var(--sa-accent)] cursor-pointer shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                <span className="font-mono-tabular font-semibold text-[var(--sa-accent)]">
                                  {task.id}
                                </span>
                                <span className="text-[var(--sa-text-muted)]">·</span>
                                <span className="text-[var(--sa-text-muted)]">{task.phase}</span>
                                <span className="text-[var(--sa-text-muted)]">·</span>
                                <span className="font-medium text-[var(--sa-text-secondary)]">{task.priority}</span>
                                <span className="text-[var(--sa-text-muted)]">·</span>
                                <span className={`font-medium ${STATUS_COLOR[task.status]}`}>
                                  {task.status}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedTasks((prev) => ({
                                    ...prev,
                                    [task.id]: !detailOpen,
                                  }))
                                }
                                className="mt-1 text-left font-medium text-sm text-[var(--sa-text)] hover:text-[var(--sa-accent)] transition-colors cursor-pointer"
                              >
                                {task.feature} — <span className="font-normal text-[var(--sa-text-secondary)]">{task.subfeature}</span>
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 pl-7 md:pl-0">
                            <select
                              value={task.status}
                              onChange={(e) =>
                                onUpdateTask(task.id, {
                                  status: e.target.value as ChecklistStatus,
                                })
                              }
                              aria-label={`Status for ${task.id}`}
                              className="rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-2.5 py-1.5 text-xs text-[var(--sa-text)]"
                            >
                              {ALL_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <select
                              value={task.priority}
                              onChange={(e) =>
                                onUpdateTask(task.id, {
                                  priority: e.target.value as ChecklistPriority,
                                })
                              }
                              aria-label={`Priority for ${task.id}`}
                              className="rounded-lg border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-2 py-1.5 text-xs font-mono-tabular text-[var(--sa-text)]"
                            >
                              {ALL_PRIORITIES.map((p) => (
                                <option key={p} value={p}>
                                  {p}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {detailOpen && (
                          <div className="pl-7 pt-2 space-y-3 text-xs">
                            <p className="text-[var(--sa-text-secondary)] leading-relaxed">
                              {task.description}
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <div className="font-semibold text-[var(--sa-text)]">Acceptance criteria</div>
                                <p className="mt-1 text-[var(--sa-text-secondary)] leading-relaxed">
                                  {task.acceptanceCriteria}
                                </p>
                              </div>
                              <div>
                                <div className="font-semibold text-[var(--sa-text)]">Dependencies</div>
                                <p className="mt-1 font-mono-tabular text-[var(--sa-text-secondary)]">
                                  {task.dependencies.length > 0 ? task.dependencies.join(', ') : 'None'}
                                </p>
                              </div>
                            </div>
                            <label className="block">
                              <span className="font-semibold text-[var(--sa-text)]">Implementation notes</span>
                              <textarea
                                rows={2}
                                value={task.notes}
                                onChange={(e) =>
                                  onUpdateTask(task.id, { notes: e.target.value })
                                }
                                placeholder="Record verification results, blocker details, or PR notes..."
                                className="mt-1 w-full rounded-xl border border-[var(--sa-border-strong)] bg-[var(--sa-surface)] px-3 py-2 text-xs text-[var(--sa-text)]"
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="sa-card rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-display text-base font-semibold text-[var(--sa-text)]">
              Reset checklist progress?
            </h3>
            <p className="text-xs text-[var(--sa-text-secondary)] leading-relaxed">
              This restores the default Prompt 1 statuses and removes your local edits and notes. Export JSON first if you want a backup.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[var(--sa-border-strong)] text-[var(--sa-text)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setShowResetModal(false);
                  setFeedback({ kind: 'ok', text: 'Checklist reset to verified Prompt 1 baseline.' });
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[var(--sa-danger)] text-white cursor-pointer"
              >
                Confirm reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
