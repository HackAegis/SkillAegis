# WorkDNA & Authenticity Indicators

WorkDNA records a chronological activity log of observable actions during local assessments and profile updates (`assessment_started`, `answer_saved`, `assessment_submitted`, `retest_completed`, `project_evidence_added`, `skill_defense_submitted`).

## What It Checks (Transparent Rules)

- Rapid completion relative to task count and expected duration.
- Checkpoint density (`answer_saved` events during the session).
- Answer completeness and keyword consistency across written/code items.

## Explicit Non-Claims

- WorkDNA is **NOT** an AI-text detector.
- Flags represent review indicators (`consistent`, `review_recommended`, `flagged`), never automatic misconduct verdicts.
- Candidates can submit an **Appeal**, and flagged submissions automatically queue inside the **Reviewer Workspace** where a human reviewer inspects WorkDNA events, 4-criterion **Skill Defense** answers, and **Project Evidence** before upholding, adjusting FairScore, or requesting a retest.
