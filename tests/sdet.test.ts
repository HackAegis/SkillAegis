import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROLE_CATALOGUE_REFERENCE, VERIFIED_RESEARCH_CITATIONS } from '../src/config/catalog';
import { createInitialSeedState } from '../src/data/demoSeed';
import { UI_STRINGS } from '../src/data/i18n';
import { PUBLIC_LOCALE } from '../src/data/publicLocale';
import {
  analyzeSkillGaps,
  calculateFairScore,
  computeBiasAnalytics,
  evaluateAssessmentSubmission,
  findDuplicateQuestions,
  generateQuestionsFromParams,
  matchJobsForCandidate,
} from '../src/services/intelligenceEngine';
import { validateImportedBackup } from '../src/services/localStore';

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS [SDET]: ${name}`);
  } catch (err) {
    console.error(`FAIL [SDET]: ${name}`);
    throw err;
  }
}

const seed = createInitialSeedState();

// 1. Localization completeness across EN, HI, MR
test('i18n Parity: Hindi and Marathi cover every English key with non-empty strings', () => {
  const enKeys = Object.keys(UI_STRINGS.en) as Array<keyof typeof UI_STRINGS.en>;
  assert.ok(enKeys.length >= 60, 'Expected full UI string dictionary');
  for (const lang of ['hi', 'mr'] as const) {
    for (const key of enKeys) {
      const val = UI_STRINGS[lang][key];
      assert.equal(typeof val, 'string', `${lang}.${key} must be a string`);
      assert.ok(val.trim().length > 0, `${lang}.${key} must not be empty`);
    }
  }
});

test('Public Locale Parity: HI and MR match EN structure across all landing, footer, and auth sections', () => {
  const en = PUBLIC_LOCALE.en;
  assert.ok(en.hero.subLine1.trim().length > 0 && en.hero.subLine2.trim().length > 0);
  for (const lang of ['hi', 'mr'] as const) {
    const loc = PUBLIC_LOCALE[lang];
    assert.ok(loc.hero.subLine1.trim().length > 0 && loc.hero.subLine2.trim().length > 0);
    assert.notEqual(loc.hero.headline, en.hero.headline, `${lang} hero headline should be localized`);
    assert.equal(loc.research.items.length, en.research.items.length, `${lang} research items mismatch`);
    assert.equal(loc.howItWorks.cards.length, en.howItWorks.cards.length, `${lang} carousel cards mismatch`);
    assert.equal(loc.pillars.length, en.pillars.length, `${lang} pillars mismatch`);
    assert.equal(loc.tracks.candidate.points.length, en.tracks.candidate.points.length);
    assert.equal(loc.tracks.candidate.previewCards.length, en.tracks.candidate.previewCards.length);
    assert.equal(loc.tracks.employer.points.length, en.tracks.employer.points.length);
    assert.equal(loc.tracks.employer.previewCards.length, en.tracks.employer.previewCards.length);
    assert.equal(loc.faq.items.length, en.faq.items.length, `${lang} faq items mismatch`);
    assert.notEqual(loc.footer.envHeading, en.footer.envHeading, `${lang} footer should be localized`);
    assert.notEqual(loc.auth.titleLogin, en.auth.titleLogin, `${lang} auth modal should be localized`);
    for (const role of ['candidate', 'employer', 'reviewer', 'admin'] as const) {
      assert.ok(loc.auth.roleCards[role].title.trim().length > 0);
      assert.ok(loc.auth.roleCards[role].subtitle.trim().length > 0);
    }
  }
});

// 2. Role Catalog & Citation Integrity
test('Catalog Integrity: unique role IDs, valid categories, non-empty skills & levels', () => {
  const validCategories = new Set([
    'Engineering',
    'Data & AI',
    'Infrastructure',
    'Quality & Security',
    'Design & Product',
  ]);
  const ids = new Set<string>();
  for (const role of ROLE_CATALOGUE_REFERENCE) {
    assert.ok(!ids.has(role.id), `Duplicate role id: ${role.id}`);
    ids.add(role.id);
    assert.ok(validCategories.has(role.category), `Invalid category: ${role.category}`);
    assert.ok(role.title.trim().length > 0);
    assert.ok(role.summary.trim().length > 0);
    assert.ok(role.coreSkills.length >= 2, `${role.id} must have >=2 coreSkills`);
    assert.ok(role.levels.length >= 1, `${role.id} must have >=1 level`);
  }
  for (const c of VERIFIED_RESEARCH_CITATIONS) {
    assert.ok(c.stat.trim().length > 0);
    assert.ok(c.source.trim().length > 0);
    assert.ok(c.url.startsWith('https://'), `Citation URL must use https: ${c.url}`);
  }
});

// 3. Seed Referential Integrity & Blind Privacy Audit
test('Seed Integrity: all users, profiles, jobs, assessments, questions, submissions, and apps link cleanly', () => {
  const emails = new Set<string>();
  const userIds = new Set<string>();
  for (const u of seed.users) {
    assert.ok(!emails.has(u.email.toLowerCase()), `Duplicate user email: ${u.email}`);
    emails.add(u.email.toLowerCase());
    userIds.add(u.id);
    assert.ok(['candidate', 'employer', 'reviewer', 'admin'].includes(u.role));
  }

  const companyIds = new Set(seed.companies.map((c) => c.id));
  const roleIds = new Set(ROLE_CATALOGUE_REFERENCE.map((r) => r.id));
  const qIds = new Set(seed.questions.map((q) => q.id));
  const rubricIds = new Set(seed.rubrics.map((r) => r.id));
  const jobIds = new Set(seed.jobs.map((j) => j.id));
  const asmIds = new Set(seed.assessments.map((a) => a.id));

  for (const p of seed.profiles) {
    assert.ok(userIds.has(p.userId));
    assert.ok(roleIds.has(p.targetRoleId), `Profile targetRoleId missing: ${p.targetRoleId}`);
    const refLower = p.anonymousRef.toLowerCase();
    for (const part of p.fullName.toLowerCase().split(/\s+/).filter((s) => s.length >= 3)) {
      assert.ok(!refLower.includes(part), `anonymousRef leaked name token "${part}"`);
    }
    const linkedUser = seed.users.find((u) => u.id === p.userId);
    const emailPrefix = linkedUser?.email.split('@')[0].toLowerCase() ?? '';
    if (emailPrefix.length >= 3) {
      assert.ok(!refLower.includes(emailPrefix), 'anonymousRef leaked email prefix');
    }
  }

  for (const j of seed.jobs) {
    assert.ok(companyIds.has(j.companyId), `Job ${j.id} company missing`);
    assert.ok(roleIds.has(j.roleId), `Job ${j.id} roleId missing`);
    assert.ok(j.minScorePercent >= 0 && j.minScorePercent <= 100);
  }

  for (const a of seed.assessments) {
    assert.ok(roleIds.has(a.roleId), `Assessment ${a.id} roleId missing`);
    assert.ok(rubricIds.has(a.rubricId), `Assessment ${a.id} rubricId missing`);
    assert.ok(a.questionIds.length > 0, `Assessment ${a.id} must have >=1 question`);
    for (const qid of a.questionIds) {
      assert.ok(qIds.has(qid), `Assessment ${a.id} missing question ${qid}`);
    }
  }

  for (const sub of seed.submissions) {
    assert.ok(asmIds.has(sub.assessmentId), `Submission ${sub.id} assessment missing`);
    assert.ok(userIds.has(sub.userId), `Submission ${sub.id} user missing`);
    assert.ok(sub.scorePercent >= 0 && sub.scorePercent <= 100);
  }

  for (const app of seed.applications) {
    assert.ok(jobIds.has(app.jobId), `App ${app.id} job missing`);
    assert.ok(companyIds.has(app.companyId), `App ${app.id} company missing`);
    assert.ok(userIds.has(app.userId), `App ${app.id} user missing`);
  }
});

// 4. Static Brand Assets & Forbidden Browser Dialogs
test('Assets & Safety: brand icons exist on disk and app avoids alert/confirm/open', () => {
  const indexHtml = fs.readFileSync(path.resolve('index.html'), 'utf-8');
  const brandMark = fs.readFileSync(path.resolve('src/components/common/BrandMark.tsx'), 'utf-8');
  const assetRefs = [...`${indexHtml}\n${brandMark}`.matchAll(/\/assets\/aistudio\/[a-zA-Z0-9._-]+/g)].map(
    (m) => m[0],
  );
  assert.ok(assetRefs.length >= 3, 'Expected official SkillAegis asset references');
  for (const ref of new Set(assetRefs)) {
    const filePath = path.resolve('public', ref.slice(1));
    assert.ok(fs.existsSync(filePath), `Referenced asset missing on disk: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 1000, `Asset looks empty/corrupt: ${filePath}`);
  }

  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walk(full);
      return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
    });

  for (const file of walk(path.resolve('src'))) {
    const src = fs.readFileSync(file, 'utf-8');
    assert.ok(!/\bwindow\.(alert|confirm|open)\s*\(/.test(src), `Forbidden popup API in ${file}`);
  }
});

// 5. CSS Theme, Select Dark Mode, Ribbon & Nav Hover Guards
test('Theme CSS Guard: color-scheme, dark select options, corner ribbon wrap, and nav hover styles present', () => {
  const css = fs.readFileSync(path.resolve('src/index.css'), 'utf-8');
  assert.ok(css.includes('color-scheme: light;'), 'Missing color-scheme: light on :root');
  assert.ok(css.includes('color-scheme: dark;'), 'Missing color-scheme: dark on .dark');
  assert.ok(css.includes('.dark select option'), 'Missing dark mode select option styling');
  assert.ok(css.includes('.sa-ribbon-wrap'), 'Missing flush corner ribbon wrapper');
  assert.ok(css.includes('.sa-nav-btn:hover'), 'Missing tactile navbar hover styling');
  assert.ok(css.includes('.dark .sa-nav-btn:hover'), 'Missing dark mode navbar hover styling');
  assert.ok(css.includes('.sa-shiny-dash'), 'Missing animated colorful shiny dash class');
});

// 6. Intelligence Engine Stress & Boundary Tests
test('Engine Boundaries: empty, extreme, and duplicate edge cases produce finite valid outputs', () => {
  const prof = seed.profiles[0];
  const rubric = seed.rubrics[0];

  const emptyGaps = analyzeSkillGaps({ ...prof, targetRoleId: 'nonexistent-role', skills: [], projects: [] }, []);
  assert.ok(Number.isFinite(emptyGaps.overallReadinessPercent));

  const zeroWeights = calculateFairScore({ ...rubric, criteria: [] }, {}, 0);
  assert.ok(!Number.isNaN(zeroWeights.totalPercent));
  assert.equal(zeroWeights.totalPercent, 0);

  const dupEmpty = findDuplicateQuestions('', seed.questions, 0.5);
  assert.equal(dupEmpty.length, 0);

  const genZero = generateQuestionsFromParams(
    {
      roleId: 'role-frontend',
      skill: 'React',
      subtopic: 'Testing',
      difficulty: 'easy',
      type: 'mcq',
      count: 0,
      seed: 1,
      createdBy: 'sdet',
    },
    seed.questions,
  );
  assert.equal(genZero.length, 0);

  const biasEmpty = computeBiasAnalytics([], []);
  assert.ok(Array.isArray(biasEmpty.blindVsResumeComparison));
  assert.equal(biasEmpty.blindVsResumeComparison.length, 0);

  const badBackupCases: unknown[] = [undefined, '', 123, [], {}, { schemaVersion: 1 }];
  for (const bad of badBackupCases) {
    assert.equal(validateImportedBackup(bad), false, 'Malformed backup must be rejected');
  }

  const jobs = matchJobsForCandidate(prof, seed.submissions, seed.jobs, seed.companies);
  assert.ok(jobs.every((j) => Number.isFinite(j.matchPercent) && j.matchPercent >= 0 && j.matchPercent <= 100));

  const emptyEval = evaluateAssessmentSubmission(
    { ...seed.assessments[0], questionIds: ['missing-q'] },
    seed.questions,
    {},
    rubric,
    -10,
    [],
    1,
  );
  assert.ok(!Number.isNaN(emptyEval.scorePercent));
  assert.equal(emptyEval.scorePercent, 0);
});

console.log(`\nALL ${passed} SDET TESTS PASSED!`);
