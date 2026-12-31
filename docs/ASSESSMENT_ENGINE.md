# Assessment Engine

The Assessment Engine supports fixed-form, randomized-order, and rule-based adaptive evaluations with persistent autosave and immutable submission snapshots.

## Modes

- **Standard Fixed-Form (`mode: 'standard'`)**: Uses the assessment's curated `questionIds` in defined order.
- **Randomized Order (`randomizeOrder: true`)**: Applies a deterministic per-user/day shuffle (`orderedQuestionIds`) stored on the `InProgressAttempt` so refreshing the page preserves the exact sequence.
- **Adaptive Demo Mode (`mode: 'adaptive'`)**: Starts at `medium` difficulty and invokes `selectNextAdaptiveQuestion` as the candidate progresses, recording `adaptiveDifficultyTrace`. Because different candidates may see different subsets, adaptive submissions include an explicit comparability caveat.

## Persistence & Integrity

- Attempts autosave to IndexedDB on every answer change and survive page reloads.
- Timer counts down from `attempt.expiresAt` and auto-submits once expired.
- Duplicate submission protection is enforced via `submittedGuardRef`.
- On submission, `assessmentSnapshot` captures `version`, `mode`, `rubricName`, optional `difficultyTrace`, and `comparabilityNote`.
- Post-submission view renders per-question rationales and optional `explanation` fields.

## Question Bank Controls

- Questions track `version` (incremented on edit), `source`, `tags`, `explanation`, and `approvalStatus` (`draft | pending_review | approved | rejected | archived`).
- Employer form displays live Jaccard similarity warnings before saving potential duplicates.
