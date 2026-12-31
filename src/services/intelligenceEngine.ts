/**
 * Skill-Aegis Local Demo Intelligence Engine
 *
 * IMPORTANT TRANSPARENCY:
 * Every function in this module is deterministic, rule-based local logic — NOT a trained
 * external AI model or production plagiarism/cheating detector. Results are explicitly
 * derived from actual user inputs, answer keys, keywords, rubrics, and recorded events.
 */

import { ROLE_CATALOGUE_REFERENCE } from '../config/catalog';
import { getSkillGraphForRole } from '../data/skillGraph';
import type { AuthenticityStatus, CodeLanguage, DifficultyLevel } from '../types/domain';
import type {
  AssessmentSubmission,
  CandidateProfile,
  CodeTestCase,
  DemoAssessment,
  DemoCompany,
  DemoJob,
  DemoQuestion,
  DemoQuestionType,
  DemoResource,
  FairScoreResult,
  FairScoreRubric,
  JobMatchResult,
  LearningRoadmap,
  ProjectEvidence,
  QuestionEvaluationResult,
  QuestionResponse,
  RoadmapTopic,
  SkillDefenseAttempt,
  SkillDefenseQuestion,
  SkillGapItem,
  SkillGapReport,
  SkillScoreItem,
  WorkDNAEvent,
} from '../types/demo';
import { makeId } from './localStore';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function normalizeText(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9#+./\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function scoreKeywordRubric(text: string, keywords: string[] = []): {
  ratio: number;
  matched: string[];
  missing: string[];
} {
  const norm = normalizeText(text);
  if (!norm) return { ratio: 0, matched: [], missing: keywords };
  if (keywords.length === 0) {
    const wordCount = norm.split(' ').filter(Boolean).length;
    return {
      ratio: Math.min(1, wordCount >= 18 ? 0.8 : wordCount >= 8 ? 0.55 : 0.3),
      matched: [],
      missing: [],
    };
  }
  const matched: string[] = [];
  const missing: string[] = [];
  for (const kw of keywords) {
    const kwNorm = normalizeText(kw);
    if (kwNorm && norm.includes(kwNorm)) matched.push(kw);
    else missing.push(kw);
  }
  const coverage = matched.length / keywords.length;
  // Slightly generous curve so covering ~60% of rubric terms earns a strong provisional score
  const ratio = Math.min(1, coverage >= 0.6 ? 0.75 + (coverage - 0.6) * 0.625 : coverage * 1.15);
  return { ratio, matched, missing };
}

/* -------------------------------------------------------------------------- */
/* 1. SAFE CODE EXECUTION (Isolated JS Web Worker + Simulated Other Languages) */
/* -------------------------------------------------------------------------- */

export interface CodeRunResult {
  executionMode: 'isolated_js_worker' | 'simulated_demo';
  passedCount: number;
  totalCount: number;
  caseResults: Array<{
    testId: string;
    description: string;
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
  }>;
  stderr?: string;
  note: string;
}

export async function runCodeSafely(
  language: CodeLanguage,
  code: string,
  testCases: CodeTestCase[],
  customInput?: string,
  keywords: string[] = [],
): Promise<CodeRunResult> {
  const casesToRun: CodeTestCase[] =
    customInput && customInput.trim().length > 0
      ? [
          {
            id: 'custom',
            input: customInput.trim(),
            expectedOutput: '(custom input preview)',
            description: 'Custom Input',
            isSample: true,
          },
          ...testCases,
        ]
      : testCases;

  if (language === 'javascript' && typeof Worker !== 'undefined') {
    const workerSource = `
      self.onmessage = function(e) {
        const { code, cases } = e.data;
        const results = [];
        try {
          const solveFn = new Function('"use strict"; ' + code + '; if (typeof solve !== "function") { throw new Error("Define function solve(input)"); } return solve;')();
          for (const c of cases) {
            try {
              const out = solveFn(c.input);
              const strOut = typeof out === 'string' ? out : JSON.stringify(out);
              results.push({ id: c.id, ok: true, output: String(strOut) });
            } catch (err) {
              results.push({ id: c.id, ok: false, output: 'Error: ' + (err && err.message ? err.message : String(err)) });
            }
          }
          self.postMessage({ ok: true, results });
        } catch (err) {
          self.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      };
    `;

    try {
      const blob = new Blob([workerSource], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);

      const workerOutput = await new Promise<{
        ok: boolean;
        results?: Array<{ id: string; ok: boolean; output: string }>;
        error?: string;
      }>((resolve) => {
        const timer = window.setTimeout(() => {
          worker.terminate();
          resolve({ ok: false, error: 'Execution timed out (1.2s safety limit).' });
        }, 1200);

        worker.onmessage = (ev) => {
          window.clearTimeout(timer);
          worker.terminate();
          resolve(ev.data as { ok: boolean; results?: Array<{ id: string; ok: boolean; output: string }>; error?: string });
        };

        worker.onerror = (ev) => {
          window.clearTimeout(timer);
          worker.terminate();
          resolve({ ok: false, error: ev.message || 'Worker syntax/runtime error.' });
        };

        worker.postMessage({ code, cases: casesToRun.map((c) => ({ id: c.id, input: c.input })) });
      });

      URL.revokeObjectURL(url);

      if (!workerOutput.ok) {
        return {
          executionMode: 'isolated_js_worker',
          passedCount: 0,
          totalCount: casesToRun.length,
          caseResults: casesToRun.map((c) => ({
            testId: c.id,
            description: c.description,
            input: c.input,
            expectedOutput: c.expectedOutput,
            actualOutput: workerOutput.error || 'Error',
            passed: false,
          })),
          stderr: workerOutput.error,
          note: 'Ran inside an isolated browser Web Worker (no DOM access, 1.2s timeout).',
        };
      }

      const caseResults = casesToRun.map((c) => {
        const found = workerOutput.results?.find((r) => r.id === c.id);
        const actual = found?.output ?? '';
        const passed =
          c.id === 'custom'
            ? Boolean(found?.ok)
            : Boolean(found?.ok && actual.trim() === c.expectedOutput.trim());
        return {
          testId: c.id,
          description: c.description,
          input: c.input,
          expectedOutput: c.expectedOutput,
          actualOutput: actual,
          passed,
        };
      });

      const scorable = caseResults.filter((c) => c.testId !== 'custom');
      return {
        executionMode: 'isolated_js_worker',
        passedCount: scorable.filter((c) => c.passed).length,
        totalCount: scorable.length,
        caseResults,
        note: 'Executed JavaScript inside an isolated browser Web Worker (no DOM/storage access, 1.2s limit).',
      };
    } catch {
      // Fall through to simulated mode if worker creation is blocked by CSP
    }
  }

  // Deterministic simulated trace for non-JS languages (Python, SQL, Java, C, C++, TS)
  const { ratio, matched } = scoreKeywordRubric(code, keywords.length > 0 ? keywords : ['return', 'for', 'select', 'solve']);
  const caseResults = casesToRun.map((c, idx) => {
    const simulatedPass = c.id === 'custom' ? code.trim().length > 12 : idx < Math.round(ratio * casesToRun.length);
    return {
      testId: c.id,
      description: c.description,
      input: c.input,
      expectedOutput: c.expectedOutput,
      actualOutput: simulatedPass
        ? c.id === 'custom'
          ? `[Simulated output preview based on ${language.toUpperCase()} structure check]`
          : c.expectedOutput
        : `[Simulated check incomplete — missing concepts: ${keywords.filter((k) => !matched.includes(k)).slice(0, 2).join(', ') || 'logic check'}]`,
      passed: simulatedPass,
    };
  });
  const scorable = caseResults.filter((c) => c.testId !== 'custom');
  return {
    executionMode: 'simulated_demo',
    passedCount: scorable.filter((c) => c.passed).length,
    totalCount: scorable.length,
    caseResults,
    note: `Simulated Demo Execution for ${language.toUpperCase()}: browser cannot safely execute ${language.toUpperCase()} natively. Real execution requires an isolated server worker.`,
  };
}

/* -------------------------------------------------------------------------- */
/* 2. ASSESSMENT EVALUATOR (Deterministic + Provisional Rubric)                */
/* -------------------------------------------------------------------------- */

export function evaluateAssessmentSubmission(
  assessment: DemoAssessment,
  questions: DemoQuestion[],
  responses: Record<string, QuestionResponse>,
  rubric: FairScoreRubric,
  durationSeconds: number,
  workDNAEvents: WorkDNAEvent[],
  attemptNumber: number,
): {
  evaluations: QuestionEvaluationResult[];
  skillBreakdown: SkillScoreItem[];
  scorePercent: number;
  passed: boolean;
  authenticityStatus: AuthenticityStatus;
  authenticityNotes: string[];
  fairScore: FairScoreResult;
} {
  const evaluations: QuestionEvaluationResult[] = questions.map((q) => {
    const res = responses[q.id];
    if (!res) {
      return {
        questionId: q.id,
        skill: q.skill,
        type: q.type,
        maxMarks: q.marks,
        awardedMarks: 0,
        isCorrect: false,
        evaluationType: q.type === 'mcq' || q.type === 'true_false' || q.type === 'multi_select' ? 'deterministic' : 'rubric_provisional',
        rationale: 'No answer provided.',
      };
    }

    if (q.type === 'mcq' || q.type === 'true_false') {
      const ok = res.selectedIndex === q.correctOptionIndex;
      return {
        questionId: q.id,
        skill: q.skill,
        type: q.type,
        maxMarks: q.marks,
        awardedMarks: ok ? q.marks : 0,
        isCorrect: ok,
        evaluationType: 'deterministic',
        rationale: ok
          ? 'Selected option matches configured answer key.'
          : `Expected option ${String.fromCharCode(65 + (q.correctOptionIndex ?? 0))}.`,
      };
    }

    if (q.type === 'multi_select') {
      const expected = new Set(q.correctOptionIndices ?? []);
      const chosen = new Set(res.selectedIndices ?? []);
      let correctHits = 0;
      let wrongHits = 0;
      chosen.forEach((idx) => {
        if (expected.has(idx)) correctHits++;
        else wrongHits++;
      });
      const rawRatio = expected.size > 0 ? Math.max(0, (correctHits - wrongHits * 0.5) / expected.size) : 0;
      const awarded = Math.round(q.marks * rawRatio);
      const exact = correctHits === expected.size && wrongHits === 0;
      return {
        questionId: q.id,
        skill: q.skill,
        type: q.type,
        maxMarks: q.marks,
        awardedMarks: awarded,
        isCorrect: exact,
        evaluationType: 'deterministic',
        rationale: exact
          ? 'All required options selected accurately.'
          : `Partial match: ${correctHits}/${expected.size} correct, ${wrongHits} extra.`,
      };
    }

    // Coding / SQL / Short answer / Debugging / Scenario -> transparent keyword + structure rubric
    const answerText = (q.type === 'coding' || q.type === 'sql' ? res.codeAnswer || res.textAnswer : res.textAnswer || res.codeAnswer) ?? '';
    const { ratio, matched, missing } = scoreKeywordRubric(answerText, q.keywords ?? []);
    const awarded = Math.round(q.marks * ratio);
    return {
      questionId: q.id,
      skill: q.skill,
      type: q.type,
      maxMarks: q.marks,
      awardedMarks: awarded,
      isCorrect: ratio >= 0.7,
      evaluationType: 'rubric_provisional',
      matchedKeywords: matched,
      missingKeywords: missing,
      rationale:
        answerText.trim().length === 0
          ? 'No response submitted.'
          : `Provisional keyword rubric match (${matched.length}/${(q.keywords ?? []).length || 1} concepts). Keyword scoring is NOT equivalent to expert human review.`,
    };
  });

  // Aggregate by skill
  const skillMap = new Map<string, { earned: number; max: number; count: number }>();
  let totalEarned = 0;
  let totalMax = 0;
  for (const ev of evaluations) {
    totalEarned += ev.awardedMarks;
    totalMax += ev.maxMarks;
    const prev = skillMap.get(ev.skill) ?? { earned: 0, max: 0, count: 0 };
    skillMap.set(ev.skill, { earned: prev.earned + ev.awardedMarks, max: prev.max + ev.maxMarks, count: prev.count + 1 });
  }

  const skillBreakdown: SkillScoreItem[] = Array.from(skillMap.entries()).map(([skill, v]) => ({
    skill,
    scorePercent: v.max > 0 ? Math.round((v.earned / v.max) * 100) : 0,
    earnedMarks: v.earned,
    maxMarks: v.max,
    questionCount: v.count,
  }));

  const scorePercent = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0;
  const passed = scorePercent >= assessment.passingScorePercent;

  // Deterministic WorkDNA authenticity rules (NEVER random AI detection!)
  const saveEvents = workDNAEvents.filter((e) => e.type === 'answer_saved').length;
  const answeredRatio = questions.length > 0 ? Object.keys(responses).length / questions.length : 0;
  const notes: string[] = [];
  let authenticityStatus: AuthenticityStatus = 'consistent';

  const minExpectedSeconds = Math.max(45, questions.length * 15);
  if (answeredRatio >= 0.75 && durationSeconds < minExpectedSeconds && saveEvents <= 1) {
    authenticityStatus = 'ambiguous';
    notes.push(`Completed ${Math.round(answeredRatio * 100)}% of tasks in ${Math.round(durationSeconds)}s with minimal save checkpoints.`);
    notes.push('Rule-based flag only — does NOT accuse misconduct. Human review & Skill Defense recommended.');
  } else if (answeredRatio === 0) {
    authenticityStatus = 'ambiguous';
    notes.push('Blank or near-blank submission recorded.');
  } else {
    notes.push(`Consistent session telemetry: ${saveEvents} save event(s) over ${Math.max(1, Math.round(durationSeconds / 60))} minute(s).`);
    if (attemptNumber > 1) notes.push(`Retest attempt #${attemptNumber} recorded cleanly on WorkDNA timeline.`);
  }

  // FairScore weighted calculation from deterministic component scores
  const answeredCount = Object.keys(responses).length;
  const completenessPct = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;
  const docItems = evaluations.filter((e) => e.type === 'short_answer' || e.type === 'scenario' || e.type === 'debugging');
  const docPct = docItems.length > 0
    ? Math.round(docItems.reduce((acc, e) => acc + (e.maxMarks > 0 ? (e.awardedMarks / e.maxMarks) * 100 : 0), 0) / docItems.length)
    : scorePercent;

  const criterionInput: Record<string, number> = {
    correctness: scorePercent,
    technical_quality: Math.min(100, Math.round(scorePercent * 0.92 + completenessPct * 0.08)),
    problem_solving: Math.min(100, Math.round(scorePercent * 0.85 + docPct * 0.15)),
    completeness: completenessPct,
    interactive_understanding: attemptNumber > 1 ? Math.min(100, scorePercent + 4) : scorePercent,
    documentation: docPct,
  };

  const fairScore = calculateFairScore(
    rubric,
    criterionInput,
    scorePercent,
    undefined,
    skillBreakdown.filter((s) => s.scorePercent < 70).map((s) => `Strengthen ${s.skill} (currently ${s.scorePercent}%).`),
  );

  return {
    evaluations,
    skillBreakdown,
    scorePercent,
    passed,
    authenticityStatus,
    authenticityNotes: notes,
    fairScore,
  };
}

/* -------------------------------------------------------------------------- */
/* 3. FAIRSCORE CALCULATOR                                                     */
/* -------------------------------------------------------------------------- */

export function calculateFairScore(
  rubric: FairScoreRubric,
  criterionScoreMap: Record<string, number>,
  originalAutomatedPercent: number,
  override?: { reason: string; reviewerUserId: string },
  recommendations: string[] = [],
): FairScoreResult {
  const weightSum = rubric.criteria.reduce((a, c) => a + c.weightPercent, 0) || 100;
  const criterionScores = rubric.criteria.map((c) => {
    const scorePercent = Math.max(0, Math.min(100, Math.round(criterionScoreMap[c.id] ?? 0)));
    const normalizedWeight = c.weightPercent / weightSum;
    return {
      criterionId: c.id,
      label: c.label,
      weightPercent: c.weightPercent,
      scorePercent,
      weightedContribution: Math.round(scorePercent * normalizedWeight * 100) / 100,
    };
  });

  const totalPercent = Math.round(criterionScores.reduce((a, c) => a + c.weightedContribution, 0));
  return {
    rubricId: rubric.id,
    criterionScores,
    totalPercent,
    originalAutomatedPercent,
    adjustedByReviewer: Boolean(override),
    adjustmentReason: override?.reason,
    adjustedByUserId: override?.reviewerUserId,
    adjustedAt: override ? new Date().toISOString() : undefined,
    recommendations:
      recommendations.length > 0
        ? recommendations
        : totalPercent >= 75
          ? ['Strong balanced rubric performance. Consider completing a Skill Defense follow-up to reinforce proof.']
          : ['Review missed questions and follow the prioritized learning roadmap before retesting.'],
  };
}

/* -------------------------------------------------------------------------- */
/* 4. SKILL GAP ANALYZER                                                       */
/* -------------------------------------------------------------------------- */

export function analyzeSkillGaps(
  profile: CandidateProfile,
  submissions: AssessmentSubmission[],
): SkillGapReport {
  const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === profile.targetRoleId) ?? ROLE_CATALOGUE_REFERENCE[0];
  const level = role.levels.find((l) => l.id === profile.targetLevelId) ?? role.levels[0];

  // Required benchmark scales slightly with level seniority
  const baseBenchmark = Math.min(90, 62 + (level.seniorityOrder - 1) * 9);

  // Pull latest skill scores from real submissions for this role (or any matching skill)
  const latestBySkill = new Map<string, number>();
  const sortedSubs = [...submissions]
    .filter((s) => s.userId === profile.userId)
    .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());

  for (const sub of sortedSubs) {
    for (const sk of sub.skillBreakdown) {
      latestBySkill.set(sk.skill.toLowerCase(), sk.scorePercent);
    }
  }

  const projectSkills = new Set(profile.projects.flatMap((p) => p.skillsUsed.map((s) => s.toLowerCase())));
  const reviewedProjectSkills = new Set(
    profile.projects
      .filter((p) => p.evidenceStatus === 'reviewed')
      .flatMap((p) => p.skillsUsed.map((s) => s.toLowerCase())),
  );
  const selfSkills = new Set(profile.skills.map((s) => s.toLowerCase()));
  const graphNodes = getSkillGraphForRole(role.id, role.coreSkills);
  const graphMap = new Map(graphNodes.map((n) => [n.skill.toLowerCase(), n]));

  const items: SkillGapItem[] = role.coreSkills.map((skill) => {
    const key = skill.toLowerCase();
    let currentPercent = 20;
    let evidenceCoveragePercent = 0;
    let source: SkillGapItem['source'] = 'profile_estimate';

    if (latestBySkill.has(key)) {
      currentPercent = latestBySkill.get(key) ?? 0;
      evidenceCoveragePercent = reviewedProjectSkills.has(key) ? 100 : projectSkills.has(key) ? 85 : 65;
      source = 'assessment';
    } else if (reviewedProjectSkills.has(key)) {
      currentPercent = 66;
      evidenceCoveragePercent = 70;
      source = 'project_evidence';
    } else if (projectSkills.has(key)) {
      currentPercent = 54;
      evidenceCoveragePercent = 40;
      source = 'project_evidence';
    } else if (selfSkills.has(key)) {
      // Manual self-listing NEVER grants high verified status or evidence coverage
      currentPercent = 38;
      evidenceCoveragePercent = 15;
      source = 'profile_estimate';
    }

    const prereqs = graphMap.get(key)?.prerequisites ?? [];
    const gapPercent = Math.max(0, baseBenchmark - currentPercent);
    const priority: SkillGapItem['priority'] =
      gapPercent >= 25 ? 'critical' : gapPercent >= 10 ? 'moderate' : 'on_track';

    const priorityReason =
      prereqs.length > 0 && gapPercent > 0
        ? `Unlocks dependent skills and requires prerequisite(s): ${prereqs.join(', ')}.`
        : source === 'profile_estimate'
          ? 'Self-listed only — unverified until assessed or backed by project evidence.'
          : gapPercent > 0
            ? `${gapPercent}% below ${level.label} target benchmark (${baseBenchmark}%).`
            : 'Meets benchmark based on recorded evidence.';

    const recommendedAction =
      source === 'assessment' && priority === 'on_track'
        ? `Maintained above ${level.label} benchmark (${currentPercent}% vs ${baseBenchmark}%).`
        : source === 'assessment'
          ? `Retarget weak areas in ${skill} to close the ${gapPercent}% gap before retesting.`
          : source === 'project_evidence'
            ? `Project evidence found for ${skill}. Take a practical assessment to verify proficiency.`
            : `Not yet assessed. Complete guided study and a diagnostic quiz on ${skill}.`;

    return {
      skill,
      currentPercent,
      requiredPercent: baseBenchmark,
      gapPercent,
      priority,
      source,
      evidenceCoveragePercent,
      prerequisiteSkills: prereqs,
      priorityReason,
      recommendedAction,
    };
  });

  // Sort prerequisites earlier when gap sizes are close
  items.sort((a, b) => {
    const aFound = (a.prerequisiteSkills?.length ?? 0) === 0 ? 8 : 0;
    const bFound = (b.prerequisiteSkills?.length ?? 0) === 0 ? 8 : 0;
    return b.gapPercent + bFound - (a.gapPercent + aFound);
  });
  const overallReadinessPercent =
    items.length > 0
      ? Math.round(items.reduce((acc, i) => acc + Math.min(100, (i.currentPercent / i.requiredPercent) * 100), 0) / items.length)
      : 0;

  const currentLevelLabel =
    overallReadinessPercent >= 85
      ? level.label
      : overallReadinessPercent >= 60
        ? 'Developing'
        : 'Foundation';

  return {
    userId: profile.userId,
    roleId: role.id,
    levelId: level.id,
    generatedAt: new Date().toISOString(),
    overallReadinessPercent,
    currentLevelLabel,
    targetLevelLabel: level.label,
    items,
    prioritySkills: items.filter((i) => i.gapPercent > 0).slice(0, 3).map((i) => i.skill),
  };
}

/* -------------------------------------------------------------------------- */
/* 5. LEARNING ROADMAP GENERATOR                                               */
/* -------------------------------------------------------------------------- */

export function generateLearningRoadmap(
  report: SkillGapReport,
  resources: DemoResource[],
  existingTopics: RoadmapTopic[] = [],
  sourceSubmissionId?: string,
): LearningRoadmap {
  const completedSet = new Set(existingTopics.filter((t) => t.completed).map((t) => t.skill.toLowerCase()));

  const topics: RoadmapTopic[] = report.items.map((item, idx) => {
    const matchedResources = resources
      .filter((r) => r.skill.toLowerCase() === item.skill.toLowerCase() || r.skill.toLowerCase().includes(item.skill.toLowerCase().split(' ')[0]))
      .slice(0, 2);

    const priority: RoadmapTopic['priority'] =
      item.gapPercent >= 25 ? 'critical' : item.gapPercent >= 10 ? 'moderate' : 'reinforcement';

    const estimatedMinutes = priority === 'critical' ? 90 : priority === 'moderate' ? 50 : 25;
    const isAlreadyStrong = item.source === 'assessment' && item.gapPercent === 0;

    return {
      id: `rm-topic-${idx + 1}-${item.skill.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      order: idx + 1,
      skill: item.skill,
      title:
        priority === 'critical'
          ? `Core Mastery: ${item.skill}`
          : priority === 'moderate'
            ? `Practice & Strengthen: ${item.skill}`
            : `Verify & Polish: ${item.skill}`,
      practiceTask:
        priority === 'critical'
          ? `Complete 2 targeted exercises on ${item.skill} and document edge cases.`
          : priority === 'moderate'
            ? `Build a small mini-task demonstrating ${item.skill} and explain one trade-off.`
            : `Take a quick refresher check or share project proof for ${item.skill}.`,
      completionCondition:
        priority === 'reinforcement'
          ? `Maintain ≥${item.requiredPercent}% on assessment.`
          : `Mark task complete and score ≥${item.requiredPercent}% on retest.`,
      priority,
      gapPercent: item.gapPercent,
      resourceIds: matchedResources.map((r) => r.id),
      estimatedMinutes,
      completed: completedSet.has(item.skill.toLowerCase()) || isAlreadyStrong,
    };
  });

  const doneCount = topics.filter((t) => t.completed).length;
  return {
    id: makeId('roadmap'),
    userId: report.userId,
    roleId: report.roleId,
    levelId: report.levelId,
    generatedAt: new Date().toISOString(),
    sourceSubmissionId,
    topics,
    progressPercent: topics.length > 0 ? Math.round((doneCount / topics.length) * 100) : 0,
  };
}

/* -------------------------------------------------------------------------- */
/* 6. QUESTION GENERATOR (Seeded Template + Curated Bank Filter)               */
/* -------------------------------------------------------------------------- */

export function generateQuestionsFromParams(
  params: {
    roleId: string;
    skill: string;
    subtopic?: string;
    difficulty: DifficultyLevel;
    type: DemoQuestionType;
    count: number;
    seed: number;
    createdBy: string;
  },
  existingBank: DemoQuestion[],
): DemoQuestion[] {
  const rng = seededRand(params.seed || Date.now());
  const topic = params.subtopic?.trim() || `${params.skill} fundamentals`;
  const difficultyMarks: Record<DifficultyLevel, number> = { easy: 10, medium: 15, hard: 20, expert: 25 };
  const marks = difficultyMarks[params.difficulty];

  // 1) Try matching curated items first
  const matching = existingBank.filter(
    (q) =>
      q.roleId === params.roleId &&
      q.skill.toLowerCase() === params.skill.toLowerCase() &&
      q.approvalStatus !== 'archived',
  );

  const generated: DemoQuestion[] = [];
  const variants = [
    { stem: `in a production team serving mobile users on slow networks`, focus: 'reliability and edge cases' },
    { stem: `when requirements change midway through a sprint`, focus: 'maintainability and trade-offs' },
    { stem: `during a peer review for an entry-level graduate project`, focus: 'correctness and clarity' },
    { stem: `while debugging an unexpected regression in staging`, focus: 'root-cause isolation and verification' },
  ];

  for (let i = 0; i < params.count; i++) {
    const pick = variants[Math.floor(rng() * variants.length)];
    const id = makeId(`qgen-${params.seed}-${i}`);
    const baseKeywords = [
      ...params.skill.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2),
      ...topic.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3),
      'test',
      'trade-off',
    ].slice(0, 6);

    if (params.type === 'mcq' || params.type === 'true_false') {
      const options =
        params.type === 'true_false'
          ? ['True', 'False']
          : [
              `Apply ${topic} with explicit validation and measurable checks (${pick.focus})`,
              `Skip verification steps to ship faster ${pick.stem}`,
              `Rely on undocumented manual assumptions for ${params.skill}`,
              `Avoid handling boundary inputs in ${topic}`,
            ];
      const correctIdx = params.type === 'true_false' ? 0 : 0;
      generated.push({
        id,
        roleId: params.roleId,
        skill: params.skill,
        subtopic: topic,
        difficulty: params.difficulty,
        type: params.type,
        prompt: `[Template #${Math.floor(rng() * 900 + 100)}] Regarding ${topic} (${params.skill}) ${pick.stem}, which statement is most accurate?`,
        options,
        correctOptionIndex: correctIdx,
        marks,
        expectedMinutes: params.difficulty === 'easy' ? 2 : 3,
        source: 'generated',
        approvalStatus: 'draft',
        createdBy: params.createdBy,
        createdAt: new Date().toISOString(),
      });
    } else if (params.type === 'multi_select') {
      generated.push({
        id,
        roleId: params.roleId,
        skill: params.skill,
        subtopic: topic,
        difficulty: params.difficulty,
        type: 'multi_select',
        prompt: `[Template #${Math.floor(rng() * 900 + 100)}] Select all sound practices when applying ${topic} (${params.skill}) ${pick.stem}.`,
        options: [
          `Verify assumptions around ${pick.focus}`,
          `Document edge cases and failure modes for ${topic}`,
          `Ignore user feedback and skip checks`,
          `Test both expected and invalid inputs`,
        ],
        correctOptionIndices: [0, 1, 3],
        marks,
        expectedMinutes: 3,
        source: 'generated',
        approvalStatus: 'draft',
        createdBy: params.createdBy,
        createdAt: new Date().toISOString(),
      });
    } else if (params.type === 'coding' || params.type === 'sql') {
      const isSql = params.type === 'sql';
      generated.push({
        id,
        roleId: params.roleId,
        skill: params.skill,
        subtopic: topic,
        difficulty: params.difficulty,
        type: params.type,
        prompt: isSql
          ? `[Template #${Math.floor(rng() * 900 + 100)}] Write a SQL query illustrating ${topic} (${params.skill}) ${pick.stem}: group records safely and filter aggregates.`
          : `[Template #${Math.floor(rng() * 900 + 100)}] Implement \`solve(input)\` for a ${params.difficulty} ${params.skill} task focusing on ${topic} (${pick.focus}). Parse JSON array input and return the cleaned count.`,
        starterCode: isSql
          ? { sql: `SELECT group_key, COUNT(*) AS total\nFROM records\nGROUP BY group_key\nHAVING COUNT(*) > 1\nORDER BY total DESC;` }
          : { javascript: `function solve(input) {\n  const items = JSON.parse(input);\n  return items.filter(Boolean).length;\n}` },
        sampleInput: isSql ? 'Table: records(id, group_key, active)' : '[1, 0, "a", null, true]',
        sampleOutput: isSql ? 'group_key | total' : '3',
        testCases: isSql
          ? [{ id: `${id}-tc1`, input: 'Aggregate check', expectedOutput: 'GROUP BY', description: 'Groups records cleanly', isSample: true }]
          : [{ id: `${id}-tc1`, input: '[1, 0, "a", null, true]', expectedOutput: '3', description: 'Filters falsy values', isSample: true }],
        keywords: isSql ? ['select', 'group by', 'count', 'having'] : baseKeywords,
        rubricSummary: `Evaluates ${topic} implementation, edge-case handling, and clarity. Draft generated locally — review before publishing.`,
        marks: marks + 5,
        expectedMinutes: 10,
        source: 'generated',
        approvalStatus: 'draft',
        createdBy: params.createdBy,
        createdAt: new Date().toISOString(),
      });
    } else {
      generated.push({
        id,
        roleId: params.roleId,
        skill: params.skill,
        subtopic: topic,
        difficulty: params.difficulty,
        type: params.type,
        prompt: `[Template #${Math.floor(rng() * 900 + 100)}] ${params.type === 'debugging' ? 'Debug & explain:' : params.type === 'scenario' ? 'Scenario:' : 'Explain:'} How would you approach ${topic} in ${params.skill} ${pick.stem}? Include concrete steps emphasizing ${pick.focus}.`,
        keywords: baseKeywords,
        rubricSummary: `Provisional rubric checks mention of ${baseKeywords.join(', ')}. Requires human review if used for high-stakes scoring.`,
        marks,
        expectedMinutes: 5,
        source: 'generated',
        approvalStatus: 'draft',
        createdBy: params.createdBy,
        createdAt: new Date().toISOString(),
      });
    }
  }

  // Note: If we return generated drafts alongside bank count context, every call matches exact params
  void matching;
  return generated;
}

/* -------------------------------------------------------------------------- */
/* 7. JOB MATCHING ENGINE                                                      */
/* -------------------------------------------------------------------------- */

export function matchJobsForCandidate(
  profile: CandidateProfile,
  submissions: AssessmentSubmission[],
  jobs: DemoJob[],
  companies: DemoCompany[],
): JobMatchResult[] {
  const companyMap = new Map(companies.map((c) => [c.id, c]));
  const userSubs = submissions.filter((s) => s.userId === profile.userId);
  const bestScoreByRole = new Map<string, number>();
  const verifiedSkills = new Set<string>();

  for (const s of userSubs) {
    const prev = bestScoreByRole.get(s.roleId) ?? -1;
    if (s.scorePercent > prev) bestScoreByRole.set(s.roleId, s.scorePercent);
    for (const sk of s.skillBreakdown) {
      if (sk.scorePercent >= 60) verifiedSkills.add(sk.skill.toLowerCase());
    }
  }

  const candidateSkills = new Set([
    ...profile.skills.map((s) => s.toLowerCase()),
    ...profile.projects.flatMap((p) => p.skillsUsed.map((s) => s.toLowerCase())),
    ...Array.from(verifiedSkills),
  ]);

  return jobs
    .filter((j) => j.status === 'published')
    .map((job) => {
      const matchedSkills = job.requiredSkills.filter((sk) => candidateSkills.has(sk.toLowerCase()));
      const missingSkills = job.requiredSkills.filter((sk) => !candidateSkills.has(sk.toLowerCase()));
      const skillRatio = job.requiredSkills.length > 0 ? matchedSkills.length / job.requiredSkills.length : 1;

      const roleBest = bestScoreByRole.get(job.roleId);
      const roleBonus = job.roleId === profile.targetRoleId ? 15 : 0;
      const verifiedBonus = roleBest !== undefined && roleBest >= job.minScorePercent ? 20 : roleBest !== undefined ? 8 : 0;
      const matchPercent = Math.min(100, Math.round(skillRatio * 65 + roleBonus + verifiedBonus));

      const eligibilityReasons: string[] = [];
      let eligible = true;
      if (profile.experienceYears < job.minExperienceYears) {
        eligible = false;
        eligibilityReasons.push(`Requires ≥${job.minExperienceYears} yrs experience (profile has ${profile.experienceYears}).`);
      } else {
        eligibilityReasons.push('Experience requirement satisfied.');
      }
      if (roleBest !== undefined && roleBest < job.minScorePercent) {
        eligible = false;
        eligibilityReasons.push(`Best role score ${roleBest}% is below minimum ${job.minScorePercent}%.`);
      } else if (roleBest !== undefined) {
        eligibilityReasons.push(`Verified score ${roleBest}% meets ≥${job.minScorePercent}% threshold.`);
      } else {
        eligibilityReasons.push('Assessment not taken yet for this role (eligibility pending proof).');
      }

      const recommendationReasons: string[] = [];
      if (job.roleId === profile.targetRoleId) recommendationReasons.push('Aligns directly with your target role.');
      if (matchedSkills.length > 0) recommendationReasons.push(`Matches ${matchedSkills.length}/${job.requiredSkills.length} required skills.`);
      if (missingSkills.length > 0) recommendationReasons.push(`Closing gaps in ${missingSkills.slice(0, 2).join(', ')} will boost readiness.`);

      return {
        job,
        companyName: companyMap.get(job.companyId)?.name ?? 'Demo Company',
        matchPercent,
        matchedSkills,
        missingSkills,
        eligible,
        eligibilityReasons,
        recommendationReasons,
      };
    })
    .sort((a, b) => b.matchPercent - a.matchPercent);
}

/* -------------------------------------------------------------------------- */
/* 8. PROJECT / RESUME EVIDENCE ANALYZER                                       */
/* -------------------------------------------------------------------------- */

export function analyzeProjectEvidence(
  projects: ProjectEvidence[],
  targetRoleId: string,
): {
  coveragePercent: number;
  evidencedSkills: string[];
  missingSkills: string[];
  summary: string;
} {
  const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === targetRoleId) ?? ROLE_CATALOGUE_REFERENCE[0];
  const corpus = projects.map((p) => `${p.title} ${p.summary} ${p.skillsUsed.join(' ')}`).join(' ').toLowerCase();

  const evidencedSkills: string[] = [];
  const missingSkills: string[] = [];
  for (const sk of role.coreSkills) {
    const tokens = sk.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    if (tokens.some((t) => corpus.includes(t))) evidencedSkills.push(sk);
    else missingSkills.push(sk);
  }
  const coveragePercent = role.coreSkills.length > 0 ? Math.round((evidencedSkills.length / role.coreSkills.length) * 100) : 0;
  return {
    coveragePercent,
    evidencedSkills,
    missingSkills,
    summary:
      projects.length === 0
        ? 'No project evidence added yet. Add 1–2 practical projects to connect work samples to your target role.'
        : `Rule-based scan across ${projects.length} project(s) maps evidence to ${evidencedSkills.length}/${role.coreSkills.length} core skills (${coveragePercent}%).`,
  };
}

/* -------------------------------------------------------------------------- */
/* 9. SKILL DEFENSE EVALUATOR                                                  */
/* -------------------------------------------------------------------------- */

export function evaluateSkillDefenseAttempt(
  userId: string,
  anonymousRef: string,
  submissionId: string,
  questions: SkillDefenseQuestion[],
  responses: Record<string, string>,
): SkillDefenseAttempt {
  const answers = questions.map((q) => {
    const text = responses[q.id] ?? '';
    const { ratio, matched, missing } = scoreKeywordRubric(text, q.keywords);
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const conceptualUnderstanding = Math.round(Math.min(100, ratio * 95 + (words >= 12 ? 8 : 0)));
    const logicalConsistency = Math.round(Math.min(100, words >= 18 ? 82 : words >= 10 ? 68 : words >= 4 ? 48 : 10));
    const technicalCorrectness = Math.round(ratio * 100);
    const hasTradeoffTerms = /(trade.?off|alternative|instead|better|complexity|memory|latency|scale|edge)/i.test(text);
    const tradeoffs = words === 0 ? 0 : Math.min(100, Math.round(technicalCorrectness * 0.65 + (hasTradeoffTerms ? 35 : 10)));
    const score = Math.round(
      conceptualUnderstanding * 0.3 +
        logicalConsistency * 0.2 +
        technicalCorrectness * 0.35 +
        tradeoffs * 0.15,
    );
    return {
      questionId: q.id,
      category: q.category ?? 'approach',
      prompt: q.prompt,
      response: text,
      provisionalScore: score,
      criterionBreakdown: {
        conceptualUnderstanding,
        logicalConsistency,
        technicalCorrectness,
        tradeoffs,
      },
      matchedKeywords: matched,
      feedback:
        text.trim().length === 0
          ? 'No defense answer submitted.'
          : score >= 70
            ? `Strong provisional clarity — covered ${matched.slice(0, 4).join(', ')}${hasTradeoffTerms ? ' and discussed trade-offs' : ''}.`
            : `Partial rubric coverage (${matched.length}/${q.keywords.length}). Consider clarifying: ${missing.slice(0, 3).join(', ')}.`,
    };
  });

  const avg = answers.length > 0 ? Math.round(answers.reduce((a, b) => a + b.provisionalScore, 0) / answers.length) : 0;
  return {
    id: makeId('sd'),
    userId,
    anonymousRef,
    submissionId,
    answers,
    averageScore: avg,
    submittedAt: new Date().toISOString(),
  };
}

/* -------------------------------------------------------------------------- */
/* 9b. DUPLICATE DETECTION (Normalized Token Jaccard Similarity)               */
/* -------------------------------------------------------------------------- */

export function findDuplicateQuestions(
  candidatePrompt: string,
  existingQuestions: DemoQuestion[],
  threshold = 0.68,
): Array<{ id: string; prompt: string; similarityPercent: number }> {
  const toTokens = (s: string) =>
    new Set(
      normalizeText(s)
        .split(' ')
        .filter((w) => w.length > 2),
    );
  const a = toTokens(candidatePrompt);
  if (a.size === 0) return [];
  const matches: Array<{ id: string; prompt: string; similarityPercent: number }> = [];
  for (const q of existingQuestions) {
    const b = toTokens(q.prompt);
    if (b.size === 0) continue;
    let intersect = 0;
    a.forEach((tok) => {
      if (b.has(tok)) intersect++;
    });
    const union = a.size + b.size - intersect;
    const sim = union > 0 ? intersect / union : 0;
    if (sim >= threshold) {
      matches.push({ id: q.id, prompt: q.prompt, similarityPercent: Math.round(sim * 100) });
    }
  }
  return matches.sort((x, y) => y.similarityPercent - x.similarityPercent);
}

/* -------------------------------------------------------------------------- */
/* 9c. RULE-BASED ADAPTIVE QUESTION SELECTOR                                   */
/* -------------------------------------------------------------------------- */

const DIFF_ORDER: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];

export function selectNextAdaptiveQuestion(
  pool: DemoQuestion[],
  answeredIds: Set<string>,
  lastQuestion: DemoQuestion | null,
  lastWasCorrect: boolean | null,
): { question: DemoQuestion | null; reason: string } {
  const remaining = pool.filter((q) => !answeredIds.has(q.id));
  if (remaining.length === 0) return { question: null, reason: 'All tasks in pool completed.' };
  if (!lastQuestion || lastWasCorrect === null) {
    const med = remaining.find((q) => q.difficulty === 'medium') ?? remaining[0];
    return { question: med, reason: 'Starting adaptive baseline at medium difficulty.' };
  }
  const curIdx = DIFF_ORDER.indexOf(lastQuestion.difficulty);
  const targetIdx = lastWasCorrect ? Math.min(DIFF_ORDER.length - 1, curIdx + 1) : Math.max(0, curIdx - 1);
  const targetDiff = DIFF_ORDER[targetIdx];

  const exactDiff = remaining.find((q) => q.difficulty === targetDiff && q.skill !== lastQuestion.skill)
    ?? remaining.find((q) => q.difficulty === targetDiff)
    ?? remaining[0];

  const reason = lastWasCorrect
    ? `Previous answer strong — stepping difficulty toward ${targetDiff.toUpperCase()} (${exactDiff.skill}).`
    : `Previous answer missed — stepping difficulty toward ${targetDiff.toUpperCase()} to probe fundamentals (${exactDiff.skill}).`;

  return { question: exactDiff, reason };
}

/* -------------------------------------------------------------------------- */
/* 10. BIASLENS & COUNTERFACTUAL SHORTLIST ANALYTICS                           */
/* -------------------------------------------------------------------------- */

export interface BiasAnalyticsResult {
  scoreBuckets: Array<{ label: string; count: number }>;
  skillAverages: Array<{ skill: string; average: number; count: number }>;
  blindVsResumeComparison: Array<{
    anonymousRef: string;
    collegeTier: string;
    cgpa: number;
    resumeBaselineRank: number;
    blindSkillRank: number;
    scorePercent: number;
    deltaLabel: string;
    authenticityStatus: AuthenticityStatus;
  }>;
  caveat: string;
}

export function computeBiasAnalytics(
  submissions: AssessmentSubmission[],
  profiles: CandidateProfile[],
): BiasAnalyticsResult {
  const buckets = [
    { label: '0–40%', min: 0, max: 40, count: 0 },
    { label: '41–60%', min: 41, max: 60, count: 0 },
    { label: '61–80%', min: 61, max: 80, count: 0 },
    { label: '81–100%', min: 81, max: 100, count: 0 },
  ];

  const skillAgg = new Map<string, { sum: number; count: number }>();
  for (const s of submissions) {
    const b = buckets.find((x) => s.scorePercent >= x.min && s.scorePercent <= x.max);
    if (b) b.count++;
    for (const sk of s.skillBreakdown) {
      const prev = skillAgg.get(sk.skill) ?? { sum: 0, count: 0 };
      skillAgg.set(sk.skill, { sum: prev.sum + sk.scorePercent, count: prev.count + 1 });
    }
  }

  const profileMap = new Map(profiles.map((p) => [p.userId, p]));
  // Latest submission per candidate
  const latestByUser = new Map<string, AssessmentSubmission>();
  for (const s of submissions) {
    const existing = latestByUser.get(s.userId);
    if (!existing || new Date(s.submittedAt).getTime() > new Date(existing.submittedAt).getTime()) {
      latestByUser.set(s.userId, s);
    }
  }

  const combined = Array.from(latestByUser.values()).map((sub) => {
    const prof = profileMap.get(sub.userId);
    const tierBonus = prof?.collegeTier === 'tier-1' ? 30 : prof?.collegeTier === 'tier-2' ? 12 : 0;
    const resumeScore = tierBonus + (prof?.cgpa ?? 7) * 5;
    return {
      anonymousRef: sub.anonymousRef,
      collegeTier: prof?.collegeTier ?? 'unranked',
      cgpa: prof?.cgpa ?? 0,
      resumeScore,
      scorePercent: sub.scorePercent,
      authenticityStatus: sub.authenticityStatus,
    };
  });

  const byResume = [...combined].sort((a, b) => b.resumeScore - a.resumeScore);
  const byBlind = [...combined].sort((a, b) => b.scorePercent - a.scorePercent);

  const blindVsResumeComparison = byBlind.map((row, idx) => {
    const resumeRank = byResume.findIndex((r) => r.anonymousRef === row.anonymousRef) + 1;
    const blindRank = idx + 1;
    const shift = resumeRank - blindRank;
    return {
      anonymousRef: row.anonymousRef,
      collegeTier: row.collegeTier,
      cgpa: row.cgpa,
      resumeBaselineRank: resumeRank,
      blindSkillRank: blindRank,
      scorePercent: row.scorePercent,
      deltaLabel: shift > 0 ? `↑ +${shift} rank in blind` : shift < 0 ? `↓ ${shift} rank in blind` : 'No rank change',
      authenticityStatus: row.authenticityStatus,
    };
  });

  return {
    scoreBuckets: buckets.map(({ label, count }) => ({ label, count })),
    skillAverages: Array.from(skillAgg.entries())
      .map(([skill, v]) => ({ skill, average: Math.round(v.sum / v.count), count: v.count }))
      .sort((a, b) => b.average - a.average)
      .slice(0, 8),
    blindVsResumeComparison,
    caveat:
      'Simulated shortlist comparison built from local demo submissions (NOT an actual hiring outcome or statistically significant fairness audit).',
  };
}
