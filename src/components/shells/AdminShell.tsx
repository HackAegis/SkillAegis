import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckSquare,
  Database,
  FileText,
  Scale,
  Shield,
  Users,
  Webhook,
} from 'lucide-react';
import { INTEGRATION_BOUNDARIES } from '../../config/environment';
import { useFirebase } from '../../firebase/FirebaseProvider';
import { listAuditLogsForAdmin, type AuditLogRecord } from '../../firebase/repository';
import type { ChecklistTask } from '../../types/domain';
import { EmptyState, StatusText } from '../common/FoundationUI';
import { ArchitectureExplorer } from './ArchitectureExplorer';
import { ChecklistView } from './ChecklistView';

type AdminSection =
  | 'users'
  | 'companies'
  | 'moderation'
  | 'monitoring'
  | 'audit'
  | 'fairness'
  | 'integrations'
  | 'architecture'
  | 'checklist';

const ADMIN_NAV: { id: AdminSection; label: string; Icon: React.ElementType }[] = [
  { id: 'users', label: 'User Management', Icon: Users },
  { id: 'companies', label: 'Company Verification', Icon: Shield },
  { id: 'moderation', label: 'Moderation', Icon: Scale },
  { id: 'monitoring', label: 'Platform Monitoring', Icon: Activity },
  { id: 'audit', label: 'Security & Audit', Icon: FileText },
  { id: 'fairness', label: 'Fairness Insights', Icon: Activity },
  { id: 'integrations', label: 'Integrations', Icon: Webhook },
  { id: 'architecture', label: 'Firebase Architecture', Icon: Database },
  { id: 'checklist', label: 'Master Checklist', Icon: CheckSquare },
];

export function AdminShell({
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
  onSwitchWorkspace: (path: '/app' | '/company' | '/reviewer') => void;
}) {
  const { authReady, isAdmin } = useFirebase();
  const [section, setSection] = useState<AdminSection>('integrations');
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [logError, setLogError] = useState<string | null>(null);

  useEffect(() => {
    if (section !== 'audit' || !authReady || !isAdmin) return;
    let active = true;
    void (async () => {
      try {
        setLogError(null);
        const items = await listAuditLogsForAdmin();
        if (active) setLogs(items);
      } catch (err) {
        if (active) setLogError(err instanceof Error ? err.message : 'Unable to read audit logs.');
      }
    })();
    return () => {
      active = false;
    };
  }, [section, authReady, isAdmin]);

  return (
    <div className="pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 xl:col-span-2 sa-card rounded-2xl p-3 space-y-3">
          <div className="px-3 pt-2">
            <div className="text-xs font-semibold text-[var(--sa-accent)]">Admin Workspace</div>
            <div className="text-[11px] text-[var(--sa-text-muted)] mt-0.5">
              Internal operations only
            </div>
          </div>
          <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-0.5" aria-label="Admin navigation">
            {ADMIN_NAV.map(({ id, label, Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 lg:w-full ${
                    active
                      ? 'bg-[var(--sa-accent-soft)] text-[var(--sa-accent)]'
                      : 'text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-subtle)] hover:text-[var(--sa-text)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
          <div className="hidden lg:block pt-3 border-t border-[var(--sa-border)] px-2 space-y-1">
            <div className="text-[11px] text-[var(--sa-text-muted)] px-1">Admin preview switch</div>
            <button type="button" onClick={() => onSwitchWorkspace('/app')} className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-muted)] cursor-pointer">
              Candidate (/app)
            </button>
            <button type="button" onClick={() => onSwitchWorkspace('/company')} className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-muted)] cursor-pointer">
              Company (/company)
            </button>
            <button type="button" onClick={() => onSwitchWorkspace('/reviewer')} className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-[var(--sa-text-secondary)] hover:bg-[var(--sa-surface-muted)] cursor-pointer">
              Reviewer (/reviewer)
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9 xl:col-span-10 space-y-6">
          {section === 'integrations' && (
            <div className="sa-card rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-[var(--sa-border)]">
                <h1 className="font-display text-lg font-semibold text-[var(--sa-text)]">
                  Firebase & External Integrations
                </h1>
                <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                  Google Firebase is the sole backend platform. No Supabase dependencies remain in active code.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] text-xs font-medium text-[var(--sa-text-muted)]">
                      <th className="py-3 px-6">Service</th>
                      <th className="py-3 px-4">Phase</th>
                      <th className="py-3 px-4">Config / Keys</th>
                      <th className="py-3 px-6 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--sa-border)] text-sm">
                    {INTEGRATION_BOUNDARIES.map((b) => (
                      <tr key={b.id} className="hover:bg-[var(--sa-surface-subtle)] transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-medium text-[var(--sa-text)]">{b.name}</div>
                          <div className="text-xs text-[var(--sa-text-secondary)] mt-0.5 max-w-md">{b.blockerNote}</div>
                        </td>
                        <td className="py-4 px-4 text-xs text-[var(--sa-text-muted)] whitespace-nowrap">{b.phase}</td>
                        <td className="py-4 px-4 font-mono-tabular text-[11px] text-[var(--sa-text-secondary)]">
                          {b.envKeysRequired.join(', ')}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <StatusText status={b.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'audit' && (
            logs.length > 0 ? (
              <div className="sa-card rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-[var(--sa-border)]">
                  <h2 className="font-display text-base font-semibold text-[var(--sa-text)]">
                    Immutable Security & Audit Logs ({logs.length})
                  </h2>
                </div>
                <div className="divide-y divide-[var(--sa-border)]">
                  {logs.map((l) => (
                    <div key={l.id} className="p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="font-mono-tabular font-semibold text-[var(--sa-accent)]">
                          {l.action} · {l.entityType}/{l.entityId}
                        </div>
                        <div className="text-[var(--sa-text-secondary)] mt-0.5">{l.summary}</div>
                      </div>
                      <span className="font-mono-tabular text-[var(--sa-text-muted)] shrink-0">
                        actor: {l.actorId.slice(0, 10)}…
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState
                title={logError ? 'Could not read audit logs' : 'No audit events recorded yet'}
                description={logError ?? 'Saving an assessment blueprint or performing privileged actions appends immutable entries to /auditLogs.'}
              />
            )
          )}

          {section === 'users' && (
            <EmptyState
              title="Role management console ready for Prompt 2"
              description="Admins manage verified /staffRoles/{uid} and /admins/{uid} documents strictly via trusted backend rules."
            />
          )}

          {section === 'companies' && (
            <EmptyState
              title="No pending company verification requests"
              description="Domain checks and employer approval gates prevent unverified companies from publishing public campaigns."
            />
          )}

          {section === 'moderation' && (
            <EmptyState
              title="No assessment items awaiting moderation"
              description="Flagged questions and multilingual parity checks route here."
            />
          )}

          {section === 'monitoring' && (
            <EmptyState
              title="Firebase quota monitoring configured"
              description="Check Firebase Console for daily Enterprise free-tier reads, writes, and live update units."
            />
          )}

          {section === 'fairness' && (
            <EmptyState
              title="Fairness Insights awaiting scored cohorts"
              description="Demographic parity and college-tier comparison audits run over completed assessment cohorts."
            />
          )}

          {section === 'architecture' && <ArchitectureExplorer />}

          {section === 'checklist' && (
            <ChecklistView
              tasks={tasks}
              lastSavedAt={lastSavedAt}
              onUpdateTask={onUpdateTask}
              onImportTasks={onImportTasks}
              onReset={onResetChecklist}
            />
          )}
        </div>
      </div>
    </div>
  );
}
