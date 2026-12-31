import React, { useState } from 'react';
import { Database, Lock, Server, ShieldCheck } from 'lucide-react';
import { INTEGRATION_BOUNDARIES } from '../../config/environment';
import { FIREBASE_CONFIG_META } from '../../firebase/client';
import { StatusText } from '../common/FoundationUI';

const FIRESTORE_COLLECTIONS = [
  { name: '/users/{userId}', boundary: 'Auth / RBAC', pk: 'uid (Google Auth)', rls: 'Owner or Admin · role locked to candidate on create', phase: 'Live Firestore' },
  { name: '/users/{userId}/private/identity', boundary: 'Sensitive PII', pk: 'docId = identity', rls: 'Owner or Admin ONLY (Employers blocked)', phase: 'Live Firestore' },
  { name: '/blindProfiles/{anonymousRef}', boundary: 'Blind Evaluation', pk: 'SA-[A-Z0-9]{4,12}', rls: 'Owner or Verified Staff/Admin · bound to users/{uid}.anonymousRef', phase: 'Live Firestore' },
  { name: '/assessmentBlueprints/{blueprintId}', boundary: 'Assessment Rules', pk: 'blueprintId', rls: 'Owner (non-archived) or Admin · enforces 100% difficulty sum', phase: 'Live Firestore' },
  { name: '/staffRoles/{uid}', boundary: 'Employer/Reviewer RBAC', pk: 'uid', rls: 'Admin write only · Owner/Admin read', phase: 'Live Firestore' },
  { name: '/admins/{uid}', boundary: 'Admin Anchor', pk: 'uid', rls: 'Admin only · verified email required', phase: 'Live Firestore' },
  { name: '/auditLogs/{logId}', boundary: 'Immutable Audit', pk: 'logId', rls: 'Verified append-only · NO update or delete', phase: 'Live Firestore' },
];

const SECURITY_LAYERS = [
  'Google Authentication with email_verified == true gating on writes',
  'Strict Split Collection Identity Vault (/users/{uid}/private/identity)',
  'No self-assigned admin/employer roles on signup',
  'Deterministic anonymousRef bound inside Firestore Security Rules',
  'Server timestamps (request.time) preventing client clock tampering',
  'Action-based updates enforcing affectedKeys().hasOnly(...)',
  'Terminal state locking on archived assessment blueprints',
  'Strict 100% difficulty sum enforced directly in Firestore rules',
  'Append-only immutable auditLogs (update and delete denied)',
  'No reliance on AI-text detectors or invisible image prompt injections',
  'Isolated sandbox worker planned for untrusted code execution',
  'ESLint-verified firestore.rules with Eight Pillars zero-trust posture',
];

export function ArchitectureExplorer() {
  const [tab, setTab] = useState<'database' | 'security' | 'services'>('database');

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sa-text)]">
            System Architecture & Blueprint
          </h1>
          <p className="mt-1 text-sm text-[var(--sa-text-secondary)] max-w-2xl">
            Live Firebase Firestore Enterprise ({FIREBASE_CONFIG_META.projectId}) synced with firebase-blueprint.json and ESLint-audited firestore.rules.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--sa-surface-muted)] self-start">
          {[
            { id: 'database', label: 'Firestore', Icon: Database },
            { id: 'security', label: 'Security', Icon: ShieldCheck },
            { id: 'services', label: 'Services', Icon: Server },
          ].map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id as typeof tab)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm'
                    : 'text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'database' && (
        <div className="space-y-6">
          <div className="sa-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-[var(--sa-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--sa-text)]">
                  Live Firestore Collections & Eight-Pillar Rules
                </h2>
                <p className="text-xs text-[var(--sa-text-secondary)] mt-0.5">
                  Strict Identity Vault segregation blocks employers and reviewers from querying candidate PII.
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[var(--sa-accent)] whitespace-nowrap">
                firestore.rules
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] text-xs font-medium text-[var(--sa-text-muted)]">
                    <th className="py-3 px-6">Collection Path</th>
                    <th className="py-3 px-4">Domain Boundary</th>
                    <th className="py-3 px-4">Document Key</th>
                    <th className="py-3 px-6">Security Rule Posture</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sa-border)] text-sm">
                  {FIRESTORE_COLLECTIONS.map((row) => (
                    <tr key={row.name} className="hover:bg-[var(--sa-surface-subtle)] transition-colors">
                      <td className="py-3.5 px-6 font-mono-tabular text-xs font-medium text-[var(--sa-text)]">
                        {row.name}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--sa-text-secondary)]">
                        {row.boundary === 'Sensitive PII' ? (
                          <span className="inline-flex items-center gap-1 text-[var(--sa-danger)] font-medium">
                            <Lock className="w-3 h-3" />
                            <span>{row.boundary}</span>
                          </span>
                        ) : (
                          row.boundary
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-[11px] text-[var(--sa-text-muted)]">
                        {row.pk}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[var(--sa-text-secondary)]">
                        {row.rls}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sa-card-subtle rounded-2xl p-6">
            <h3 className="font-display text-sm font-semibold text-[var(--sa-text)]">
              Database Details & Deferred Collections
            </h3>
            <p className="mt-2 text-xs text-[var(--sa-text-secondary)] leading-relaxed font-mono-tabular">
              Project: {FIREBASE_CONFIG_META.projectId} · Database: {FIREBASE_CONFIG_META.databaseId}
            </p>
            <p className="mt-2 text-xs text-[var(--sa-text-secondary)] leading-relaxed font-mono-tabular">
              Planned Phase 2/3 collections: questionBanks · questions · assessmentSessions · submissions · workDnaEvents · authenticityChecks · humanReviews · appeals · fairScores · certificates · skillPassports · jobListings · applications · shortlists
            </p>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="sa-card rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-[var(--sa-text)]">
            Hardened Firestore Security Posture
          </h2>
          <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
            Review and harden generated rules further before broad public launch.
          </p>
          <ol className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
            {SECURITY_LAYERS.map((rule, idx) => (
              <li key={rule} className="pt-2 flex items-start gap-3 text-sm text-[var(--sa-text)]">
                <span className="font-mono-tabular text-xs font-semibold text-[var(--sa-accent)] mt-0.5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="leading-relaxed">{rule}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {tab === 'services' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {INTEGRATION_BOUNDARIES.map((b) => (
            <div key={b.id} className="sa-card rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-sm font-semibold text-[var(--sa-text)]">{b.name}</h3>
                  <StatusText status={b.status} />
                </div>
                <p className="mt-2 text-xs text-[var(--sa-text-secondary)] leading-relaxed">{b.purpose}</p>
                <p className="mt-2 text-xs text-[var(--sa-text-muted)]">{b.blockerNote}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--sa-border)] font-mono-tabular text-[11px] text-[var(--sa-text-muted)]">
                {b.phase} · {b.envKeysRequired.join(', ')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
