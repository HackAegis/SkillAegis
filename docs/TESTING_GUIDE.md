# Skill-Aegis — Testing Guide

## 1. Automated Verification Commands
Run from the project root:

```bash
# 1. Automated local intelligence & workflow consistency suite (zero extra deps)
npm test

# 2. TypeScript strict type-check (catches undefined names & invalid types)
npm run lint

# 3. Production Vite bundle check
npm run build
```

## 2. What `tests/prompt3.test.ts` Covers
- **Skill Gap Analyzer:** no-history profile estimate separation, role-switch recalculation, empty skills/projects edge cases.
- **Roadmap Generator:** preserves completed topics across recalculation, handles empty resource lists.
- **Question Generator & Duplicate Detection:** deterministic seed consistency, role/difficulty/count bounds, Jaccard similarity warning for duplicates.
- **Assessment Evaluator:** correct MCQ, partial multi-select, keyword short-answer, empty responses, zero-question safe denominator (`NaN` guard).
- **Adaptive Stepping:** avoids repeating answered items, terminates cleanly on exhausted pool.
- **Job Matching Engine:** descending score sort, empty job list, novice eligibility detection.
- **FairScore Engine:** weighted rubric calculation, zero scores, reviewer override preserving immutable `originalAutomatedPercent`.
- **Project Evidence & Skill Defense:** structured coverage percentage & 4-criterion defense breakdown.
- **Backup Validation & Hashing:** accepts valid seed DB, rejects malformed inputs, deterministic hash output.
- **Cross-Role Consistency (Scenarios A–D):** verifies `users ↔ profiles`, masked `CAND-*` prefixes, `applications ↔ jobs/companies`, and BiasLens output caveat.

## 3. Manual End-to-End QA Checklist
1. **Language Switch (EN → हिन्दी → मराठी):** Switch language in the top utility strip; verify navigation, workspace titles, candidate tabs, accessibility popover, and assessment instructions update live while code blocks remain standard monospace syntax.
2. **Accessibility Popover:** Test `Large`/`XL` text size, `High Contrast`, `Reduced Motion`, and `Simplified Layout` in both Light and Dark themes; refresh browser to confirm persistence.
3. **Offline Mode:** Toggle DevTools Network → Offline; verify `OfflineBanner` appears with timed-exam policy disclaimer, learning notes save locally, and Coding Lab drafts restore after refresh.
4. **SkillGraph & Learning Notes:** Click a node in `SkillGraphExplorer`, test `Study in Roadmap` and `Test This Skill`, add offline learning notes, and refresh to verify persistence.
5. **Project URL Validation & Proof Tiers:** Submit an invalid URL (`ftp://bad`) and verify inline `role="alert"` error. Check skills show appropriate proof tier labels (`Self-declared`, `Assessment-supported`, `Reviewer-reviewed`, `Certified`).
6. **Job Discovery & Details Modal:** Filter by Role, Skill, Experience, Location, Mode, and Eligible-only; open `View Details` and click `Study Missing Skills`.
7. **Public Profile Preview:** In `Skill Passport`, click `Public Profile Preview`; verify College/Degree and City/State default to hidden and toggle dynamically.
8. **Employer Counterfactual & Trust Analytics:** Open `Blind vs. Résumé Demo` to inspect Selection Explanations; open `Reports` to review Employer Trust Analytics KPIs.
9. **Admin BiasLens Small-Sample Notice:** Open `/admin` → `BiasLens & Stats`; verify small-sample suppression notice (`n < 5`) and Role-Wise Performance breakdown.
10. **Notification Center:** Click the bell icon, toggle category filters (Assessments / Learning / Hiring / Review), and click `Open` on an alert to jump to its workspace.
