import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, CircleAlert, GitBranch, Layers } from 'lucide-react';
import { ROLE_CATALOGUE_REFERENCE } from '../../config/catalog';
import { getSkillGraphForRole, type SkillNode } from '../../data/skillGraph';
import type { SkillGapItem } from '../../types/demo';
import { DemoBadge } from '../common/DemoBadge';

interface SkillGraphExplorerProps {
  roleId: string;
  gapItems: SkillGapItem[];
  onOpenRoadmap?: (skill: string) => void;
  onOpenAssessments?: (skill: string) => void;
}

const TIER_LABELS: Record<0 | 1 | 2, string> = {
  0: 'Tier 1 · Foundations',
  1: 'Tier 2 · Core Capabilities',
  2: 'Tier 3 · Applied & Systems',
};

export function SkillGraphExplorer({ roleId, gapItems, onOpenRoadmap, onOpenAssessments }: SkillGraphExplorerProps) {
  const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === roleId) ?? ROLE_CATALOGUE_REFERENCE[0];
  const nodes = useMemo(() => getSkillGraphForRole(role.id, role.coreSkills), [role]);
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '');

  const gapBySkill = useMemo(() => {
    const map = new Map<string, SkillGapItem>();
    for (const item of gapItems) {
      map.set(item.skill.toLowerCase(), item);
    }
    return map;
  }, [gapItems]);

  const tiers: Array<0 | 1 | 2> = [0, 1, 2];
  const activeNode: SkillNode | undefined = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const activeGap = activeNode ? gapBySkill.get(activeNode.skill.toLowerCase()) : undefined;

  const statusTone = (gap?: SkillGapItem) => {
    if (!gap) return { border: 'border-[var(--sa-border)]', text: 'text-[var(--sa-text-muted)]', label: 'Unmapped' };
    if (gap.source !== 'assessment' && gap.evidenceCoveragePercent !== undefined && gap.evidenceCoveragePercent < 40) {
      return { border: 'border-[var(--sa-warning)]/40', text: 'text-[var(--sa-warning)]', label: 'Unverified' };
    }
    if (gap.priority === 'critical') return { border: 'border-[var(--sa-danger)]/45', text: 'text-[var(--sa-danger)]', label: 'Priority Gap' };
    if (gap.priority === 'moderate') return { border: 'border-[var(--sa-warning)]/40', text: 'text-[var(--sa-warning)]', label: 'Developing' };
    return { border: 'border-[var(--sa-success)]/45', text: 'text-[var(--sa-success)]', label: 'On Track' };
  };

  return (
    <div className="sa-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[var(--sa-accent)]" />
            <h3 className="font-display text-base font-bold text-[var(--sa-text)]">SkillGraph Explorer</h3>
            <DemoBadge label="Deterministic Taxonomy" tone="info" />
          </div>
          <p className="mt-1 text-xs text-[var(--sa-text-secondary)] max-w-2xl">
            Prerequisite map for <span className="font-semibold text-[var(--sa-text)]">{role.title}</span>. Proficiency estimates are kept separate from verified evidence coverage—self-listed skills never count as verified.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--sa-text-muted)]">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[var(--sa-success)]" /> On Track</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[var(--sa-warning)]" /> Unverified / Developing</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[var(--sa-danger)]" /> Priority Gap</span>
        </div>
      </div>

      {/* Tier Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tiers.map((tier) => {
          const tierNodes = nodes.filter((n) => n.tier === tier);
          return (
            <div key={tier} className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-[var(--sa-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  {TIER_LABELS[tier]}
                </span>
                {tier < 2 && <ArrowRight className="w-3.5 h-3.5 hidden md:block" />}
              </div>
              {tierNodes.map((node) => {
                const gap = gapBySkill.get(node.skill.toLowerCase());
                const tone = statusTone(gap);
                const selected = activeNode?.id === node.id;
                const est = gap?.currentPercent ?? 0;
                const cov = gap?.evidenceCoveragePercent ?? 0;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer bg-[var(--sa-surface)] ${
                      selected ? 'border-[var(--sa-accent)] ring-1 ring-[var(--sa-accent)]/30' : tone.border
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--sa-text)] leading-snug">{node.skill}</span>
                      <span className={`text-[10px] font-semibold uppercase shrink-0 ${tone.text}`}>{tone.label}</span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <div>
                        <div className="flex justify-between text-[10px] text-[var(--sa-text-muted)]">
                          <span>Est. Proficiency</span>
                          <span className="font-mono-tabular font-semibold text-[var(--sa-text)]">{est}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--sa-surface-muted)] overflow-hidden mt-0.5">
                          <div className="h-full bg-[var(--sa-accent)]" style={{ width: `${Math.min(100, est)}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px] text-[var(--sa-text-muted)]">
                          <span>Evidence Coverage</span>
                          <span className="font-mono-tabular font-semibold text-[var(--sa-text)]">{cov}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--sa-surface-muted)] overflow-hidden mt-0.5">
                          <div
                            className={`h-full ${cov >= 60 ? 'bg-[var(--sa-success)]' : 'bg-[var(--sa-warning)]'}`}
                            style={{ width: `${Math.min(100, cov)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    {node.prerequisites.length > 0 && (
                      <p className="mt-2 text-[10px] text-[var(--sa-text-muted)] truncate">
                        Requires: {node.prerequisites.join(', ')}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Selected Node Inspector */}
      {activeNode && (
        <div className="rounded-xl border border-[var(--sa-border)] bg-[var(--sa-surface)] p-4 grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[var(--sa-text)]">{activeNode.skill}</span>
              <span className="text-[11px] text-[var(--sa-text-muted)]">· {activeNode.category}</span>
              {activeGap?.source === 'assessment' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sa-success)]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Assessment-backed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sa-warning)]">
                  <CircleAlert className="w-3.5 h-3.5" /> {activeGap?.source === 'project_evidence' ? 'Project-linked (unverified)' : 'Self-listed only (unverified)'}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--sa-text-secondary)]">
              {activeGap?.priorityReason ?? activeGap?.recommendedAction ?? 'Complete a role assessment or add project proof to measure this node.'}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeNode.subskills.map((sub) => (
                <span
                  key={sub}
                  className="px-2 py-1 rounded-md border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)] text-[11px] text-[var(--sa-text-secondary)]"
                >
                  {sub}
                </span>
              ))}
            </div>
          </div>
          <div className="text-xs space-y-1.5 border-t md:border-t-0 md:border-l border-[var(--sa-border)] pt-3 md:pt-0 md:pl-4">
            <div className="flex justify-between">
              <span className="text-[var(--sa-text-muted)]">Prerequisites</span>
              <span className="font-medium text-[var(--sa-text)] text-right">
                {activeNode.prerequisites.length > 0 ? activeNode.prerequisites.join(', ') : 'None (entry node)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sa-text-muted)]">Target Score</span>
              <span className="font-mono-tabular font-semibold text-[var(--sa-text)]">{activeGap?.requiredPercent ?? 70}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sa-text-muted)]">Gap Remaining</span>
              <span className={`font-mono-tabular font-semibold ${(activeGap?.gapPercent ?? 0) > 0 ? 'text-[var(--sa-danger)]' : 'text-[var(--sa-success)]'}`}>
                {activeGap?.gapPercent ?? 0}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sa-text-muted)]">Source Basis</span>
              <span className="capitalize text-[var(--sa-text-secondary)]">{(activeGap?.source ?? 'profile_estimate').replace(/_/g, ' ')}</span>
            </div>
            {(onOpenRoadmap || onOpenAssessments) && (
              <div className="flex flex-wrap gap-2 pt-2.5">
                {onOpenRoadmap && (
                  <button
                    type="button"
                    onClick={() => onOpenRoadmap(activeNode.skill)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[var(--sa-border-strong)] bg-[var(--sa-surface-subtle)] text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] cursor-pointer"
                  >
                    Study in Roadmap
                  </button>
                )}
                {onOpenAssessments && (
                  <button
                    type="button"
                    onClick={() => onOpenAssessments(activeNode.skill)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[var(--sa-accent)] hover:bg-[var(--sa-accent-hover)] text-white cursor-pointer"
                  >
                    Test This Skill
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
