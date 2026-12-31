# FairScore Design

FairScore computes an explainable weighted score from configurable rubrics (`db.rubrics`) rather than an opaque black-box rating.

## Seeded Rubrics

- **General Technical FairScore** (default weighted criteria across correctness, reasoning, code/solution quality, and edge-case coverage).
- **Objective MCQ Rubric** (`rubric-mcq-objective`).
- **SQL & Data Analytics Rubric** (`rubric-sql-data`).

## Immutability of Original Scores

- `originalScorePercent` is always preserved on every `AssessmentSubmission`.
- When a human reviewer adjusts criterion scores in the **Reviewer Workspace**, both `decisionNote` and `adjustmentReason` are required, and the submission records `adjustedByReviewer`, `adjustedByUserId`, `adjustedAt`, and `adjustmentReason`.
- Technical FairScore remains strictly separated from `authenticityStatus` and is never reduced automatically by a flag.
