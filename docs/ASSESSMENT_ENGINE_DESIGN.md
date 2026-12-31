# Assessment Engine Design — Skill-Aegis

## Extensible Role & Level Model

Roles and levels are data-driven, never hardcoded to software engineering alone:
- **SDE**: `SDE-1` / `SDE-2` / `Senior SDE` / `Staff / Lead Engineer`
- **Frontend / Full Stack**: `Beginner` / `Junior` / `Mid-Level` / `Senior`
- **Backend / AI-ML / DevOps / QA**: `Foundation` / `Intermediate` / `Advanced`
- **Product Management**: `Associate PM` / `Product Manager` / `Senior PM`

## Assessment Question Metadata

Every question carries structured metadata:
- `roleId`, `levelId`, `skillId`, `subtopic`
- `difficulty`: `easy` | `medium` | `hard` | `expert`
- `questionType`: `mcq` | `coding` | `sql` | `debugging` | `short_answer` | `system_design` | `case_study` | `explain_your_work`
- `expectedMinutes`, `marks`, `evaluationMethod`
- `languageAvailability` (`en`, `hi`, `mr`)
- `source`: `employer_uploaded` | `platform_curated` | `ai_suggested`
- `version`, `approvalStatus` (`draft` | `in_review` | `approved` | `rejected` | `archived`)

## Employer Control Over Question Banks

- Employers may create questions manually or bulk-import CSV/Excel banks with strict row validation.
- AI may suggest draft questions, explanations, and test cases, **but all AI outputs enter in `draft` status**.
- Employer-approved content always takes precedence.
- **Approved Pool Rule**: When an employer configures an assessment from an approved pool, every eligible applicant receives items strictly from that approved pool with randomized order—preserving total marks, duration, and difficulty ratios without silently substituting different difficulties.

## Blueprint Integrity Invariants (`src/services/boundaries.ts`)

1. `durationMinutes > 0`
2. `totalMarks > 0`
3. `0 <= passingThresholdPercent <= 100`
4. `difficultyDistribution.easy + medium + hard + expert === 100`

## Logical Components (Phases 2 & 3)

1. **Task Validation Engine**: Runs objective checks and sandboxed tests.
2. **WorkDNA Evidence Engine**: Captures meaningful submission revisions and artifacts.
3. **Authenticity Analysis Engine**: Flags patterns into `consistent`, `ambiguous`, or `conflicting` without AI-detector verdicts.
4. **Explain-Your-Work**: Short follow-up questions anchored to submitted artifacts.
5. **Human Review & Appeal**: Transparent reviewer adjudication with immutable logs.
6. **FairScore Engine**: Explainable, rubric-weighted score separated from authenticity status.
