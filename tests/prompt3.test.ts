import assert from 'node:assert/strict';
import { createInitialSeedState } from '../src/data/demoSeed';
import {
  analyzeProjectEvidence,
  analyzeSkillGaps,
  calculateFairScore,
  computeBiasAnalytics,
  evaluateAssessmentSubmission,
  evaluateSkillDefenseAttempt,
  findDuplicateQuestions,
  generateLearningRoadmap,
  generateQuestionsFromParams,
  matchJobsForCandidate,
  selectNextAdaptiveQuestion,
} from '../src/services/intelligenceEngine';
import { demoHashString, validateImportedBackup } from '../src/services/localStore';
import type { CandidateProfile, DemoQuestion, QuestionResponse } from '../src/types/demo';

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

const seedDb = createInitialSeedState();
const sampleProfile: CandidateProfile = structuredClone(seedDb.profiles[0]);
const sampleRubric = seedDb.rubrics[0];

// 1. Skill Gap Analyzer
test('Skill Gap Analyzer: no history uses profile estimates with low evidence coverage', () => {
  const report = analyzeSkillGaps(sampleProfile, []);
  assert.ok(report.items.length > 0, 'Expected gap items for target role');
  assert.ok(report.overallReadinessPercent >= 0 && report.overallReadinessPercent <= 100);
  for (const item of report.items) {
    assert.ok(item.evidenceCoveragePercent !== undefined);
    assert.ok(item.source !== 'assessment', 'Self-listed profile cannot count as assessment evidence');
  }
});

test('Skill Gap Analyzer: switching target role recalculates gap skills', () => {
  const feReport = analyzeSkillGaps({ ...sampleProfile, targetRoleId: 'role-frontend' }, []);
  const daReport = analyzeSkillGaps({ ...sampleProfile, targetRoleId: 'role-data-analyst' }, []);
  const feSkills = feReport.items.map((i) => i.skill).join('|');
  const daSkills = daReport.items.map((i) => i.skill).join('|');
  assert.notEqual(feSkills, daSkills, 'Role switch must change analyzed core skills');
});

test('Skill Gap Analyzer: handles empty skills/projects gracefully', () => {
  const emptyProf: CandidateProfile = { ...sampleProfile, skills: [], projects: [] };
  const report = analyzeSkillGaps(emptyProf, []);
  assert.ok(report.items.length > 0);
  assert.ok(report.prioritySkills.length > 0);
});

// 2. Roadmap Generator
test('Roadmap Generator: preserves completed topics across recalculation', () => {
  const report = analyzeSkillGaps(sampleProfile, seedDb.submissions);
  const first = generateLearningRoadmap(report, seedDb.resources, []);
  assert.ok(first.topics.length > 0);
  const completedFirst = first.topics.map((t, idx) => (idx === 0 ? { ...t, completed: true } : t));
  const second = generateLearningRoadmap(report, seedDb.resources, completedFirst);
  const kept = second.topics.find((t) => t.skill.toLowerCase() === completedFirst[0].skill.toLowerCase());
  assert.equal(kept?.completed, true, 'Previously completed skill topic must stay completed');
  assert.ok(second.progressPercent > 0);
});

test('Roadmap Generator: works with empty resources array', () => {
  const report = analyzeSkillGaps(sampleProfile, []);
  const rm = generateLearningRoadmap(report, [], []);
  assert.ok(rm.topics.length > 0);
  assert.equal(rm.progressPercent, 0);
});

// 3. Question Generator & Duplicate Detection
test('Question Generator: deterministic output respects count, role, and difficulty', () => {
  const a = generateQuestionsFromParams(
    {
      roleId: 'role-frontend',
      skill: 'React',
      subtopic: 'Hooks',
      difficulty: 'hard',
      type: 'mcq',
      count: 3,
      seed: 42,
      createdBy: 'test-runner',
    },
    seedDb.questions,
  );
  const b = generateQuestionsFromParams(
    {
      roleId: 'role-frontend',
      skill: 'React',
      subtopic: 'Hooks',
      difficulty: 'hard',
      type: 'mcq',
      count: 3,
      seed: 42,
      createdBy: 'test-runner',
    },
    seedDb.questions,
  );
  assert.equal(a.length, 3);
  assert.equal(a[0].prompt, b[0].prompt, 'Same seed must produce deterministic prompts');
  assert.equal(a[0].difficulty, 'hard');
  assert.equal(a[0].roleId, 'role-frontend');
});

test('Duplicate Question Detection: catches high-overlap prompts', () => {
  const target = seedDb.questions[0];
  const matches = findDuplicateQuestions(target.prompt, seedDb.questions, 0.6);
  assert.ok(matches.length >= 1, 'Exact prompt must be flagged as duplicate');
  assert.equal(matches[0].id, target.id);
  const unrelated = findDuplicateQuestions('Explain quantum lattice cryptography proofs over rings', seedDb.questions, 0.7);
  assert.equal(unrelated.length, 0);
});

// 4. Assessment Evaluator & Edge Cases
test('Assessment Evaluator: handles correct, incorrect, empty, and partial responses', () => {
  const mcq: DemoQuestion = {
    id: 't-mcq',
    roleId: 'role-frontend',
    skill: 'React',
    subtopic: 'State',
    difficulty: 'easy',
    type: 'mcq',
    prompt: 'What triggers a React re-render?',
    options: ['State update', 'Comment'],
    correctOptionIndex: 0,
    marks: 10,
    expectedMinutes: 1,
    source: 'curated',
    approvalStatus: 'approved',
    createdBy: 'test-runner',
    createdAt: new Date().toISOString(),
  };
  const multi: DemoQuestion = {
    ...mcq,
    id: 't-multi',
    type: 'multi_select',
    correctOptionIndices: [0, 1],
    marks: 10,
  };
  const shortQ: DemoQuestion = {
    ...mcq,
    id: 't-short',
    type: 'short_answer',
    keywords: ['state', 'effect'],
    marks: 10,
  };
  const asm = {
    ...seedDb.assessments[0],
    id: 't-asm',
    questionIds: ['t-mcq', 't-multi', 't-short'],
    passingScorePercent: 60,
  };
  const responses: Record<string, QuestionResponse> = {
    't-mcq': { questionId: 't-mcq', selectedIndex: 0, savedAt: new Date().toISOString() },
    't-multi': { questionId: 't-multi', selectedIndices: [0], savedAt: new Date().toISOString() },
    't-short': { questionId: 't-short', textAnswer: 'We update state inside a controlled effect.', savedAt: new Date().toISOString() },
  };
  const res = evaluateAssessmentSubmission(asm, [mcq, multi, shortQ], responses, sampleRubric, 120, [], 1);
  assert.equal(res.evaluations.length, 3);
  assert.equal(res.evaluations[0].isCorrect, true);
  assert.ok(res.scorePercent >= 50 && res.scorePercent <= 100);

  // Empty responses edge case
  const emptyRes = evaluateAssessmentSubmission(asm, [mcq, multi, shortQ], {}, sampleRubric, 10, [], 2);
  assert.equal(emptyRes.scorePercent, 0);
  assert.equal(emptyRes.passed, false);
});

test('Assessment Evaluator: handles zero questions safely without NaN', () => {
  const asm = { ...seedDb.assessments[0], questionIds: [] };
  const res = evaluateAssessmentSubmission(asm, [], {}, sampleRubric, 0, [], 1);
  assert.ok(!Number.isNaN(res.scorePercent));
  assert.equal(res.scorePercent, 0);
});

// 5. Adaptive Selection
test('Adaptive Question Selection: avoids repeating answered items and terminates cleanly', () => {
  const pool = seedDb.questions.filter((q) => q.roleId === 'role-frontend');
  const answered = new Set<string>();
  const first = selectNextAdaptiveQuestion(pool, answered, null, null);
  assert.ok(first.question !== null);
  answered.add(first.question.id);
  const second = selectNextAdaptiveQuestion(pool, answered, first.question, true);
  assert.ok(second.question === null || second.question.id !== first.question.id);

  // Exhausted pool
  const all = new Set(pool.map((q) => q.id));
  const done = selectNextAdaptiveQuestion(pool, all, first.question, false);
  assert.equal(done.question, null);
});

// 6. Job Matching Engine
test('Job Matching Engine: ranks matches, detects missing skills, handles empty jobs', () => {
  const empty = matchJobsForCandidate(sampleProfile, seedDb.submissions, [], seedDb.companies);
  assert.equal(empty.length, 0);

  const matches = matchJobsForCandidate(sampleProfile, seedDb.submissions, seedDb.jobs, seedDb.companies);
  assert.ok(matches.length > 0);
  for (let i = 1; i < matches.length; i++) {
    assert.ok(matches[i - 1].matchPercent >= matches[i].matchPercent, 'Matches must be sorted descending');
  }
  const novice: CandidateProfile = { ...sampleProfile, skills: [], experienceYears: 0 };
  const noviceMatches = matchJobsForCandidate(novice, [], seedDb.jobs, seedDb.companies);
  assert.ok(noviceMatches.some((m) => !m.eligible || m.missingSkills.length > 0));
});

// 7. FairScore Engine
test('FairScore Engine: respects weights, zero scores, and reviewer overrides without losing original score', () => {
  const zeroScore = calculateFairScore(sampleRubric, {}, 0);
  assert.equal(zeroScore.totalPercent, 0);
  assert.equal(zeroScore.originalAutomatedPercent, 0);
  assert.equal(zeroScore.adjustedByReviewer, false);

  const overridden = calculateFairScore(
    sampleRubric,
    { [sampleRubric.criteria[0].id]: 85 },
    62,
    { reason: 'Verified project architecture depth', reviewerUserId: 'u-reviewer' },
  );
  assert.equal(overridden.originalAutomatedPercent, 62, 'Original automated score must remain preserved');
  assert.equal(overridden.adjustedByReviewer, true);
  assert.equal(overridden.adjustmentReason, 'Verified project architecture depth');
});

// 8. Project Evidence & Skill Defense
test('Project Evidence Analyzer & Skill Defense return structured scores', () => {
  const ev = analyzeProjectEvidence(sampleProfile.projects, sampleProfile.targetRoleId);
  assert.ok(ev.coveragePercent >= 0 && ev.coveragePercent <= 100);
  const dq = seedDb.skillDefenseBank.slice(0, 2);
  const def = evaluateSkillDefenseAttempt(
    sampleProfile.userId,
    sampleProfile.anonymousRef,
    'sub-test',
    dq,
    Object.fromEntries(dq.map((q) => [q.id, 'I used memoization and traded memory for lower latency with clear edge-case handling.'])),
  );
  assert.ok(def.answers.length === dq.length);
  assert.ok(def.answers[0].criterionBreakdown !== undefined);
});

// 9. Backup Validation & Deterministic Hash
test('Backup Validation accepts valid seed DB and rejects malformed input', () => {
  assert.equal(validateImportedBackup(seedDb), true);
  assert.equal(validateImportedBackup(null), false);
  assert.equal(validateImportedBackup({ schemaVersion: 99 }), false);
  assert.equal(demoHashString('skill-aegis'), demoHashString('skill-aegis'));
  assert.notEqual(demoHashString('skill-aegis'), demoHashString('other'));
});

// 10. Cross-Role Consistency & BiasLens (Scenarios A/B/C/D)
test('Cross-Role Seed Consistency: blind refs, submissions, applications, and BiasLens stay linked', () => {
  const userIds = new Set(seedDb.users.map((u) => u.id));
  for (const prof of seedDb.profiles) {
    assert.ok(userIds.has(prof.userId), `Profile ${prof.userId} must map to user`);
    assert.ok(prof.anonymousRef.startsWith('SA-'), 'Candidate anonymousRef must use masked SA- prefix');
    assert.ok(!prof.anonymousRef.toLowerCase().includes(prof.fullName.split(' ')[0].toLowerCase()), 'anonymousRef must not leak candidate name');
  }
  for (const app of seedDb.applications) {
    assert.ok(seedDb.jobs.some((j) => j.id === app.jobId), 'Application must reference valid job');
    assert.ok(seedDb.companies.some((c) => c.id === app.companyId), 'Application must reference valid company');
  }
  const bias = computeBiasAnalytics(seedDb.submissions, seedDb.profiles);
  assert.ok(bias.blindVsResumeComparison.length > 0);
  assert.ok(bias.caveat.length > 10);
});

console.log(`\nALL ${passed} TESTS PASSED!`);
