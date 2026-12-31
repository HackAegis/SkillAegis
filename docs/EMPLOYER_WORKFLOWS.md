# Employer Workflows

The Employer Workspace (`/company`) operates on the shared local IndexedDB state so actions reflect immediately in Candidate, Reviewer, and Admin views.

## Core Workflows

1. **Job Management**: Create, publish/unpublish, and delete sample listings with role, location, work mode, required skills, passing threshold, and optional deadline.
2. **Question Bank & Duplicate Detection**: Author manual questions, generate seeded draft templates, import CSV rows, approve/reject/archive items, track `version` increments, and inspect live Jaccard similarity warnings before saving.
3. **Assessment Builder**: Choose **Standard Fixed-Form** or **Adaptive (Rule-Based)** mode, select a FairScore rubric, toggle deterministic question order randomization, and publish to Candidates.
4. **Anonymous Candidate Review**:
   - **Blind Skill View**: Hides candidate name, college tier, and CGPA behind `anonymousRef`.
   - **Side-by-Side Comparison Matrix**: Compare up to 3 anonymous candidates across FairScore, Match %, Authenticity, Reviewed Projects, Skill Defense Avg, and status.
   - **Anonymous Evidence Card Modal**: Inspect skill breakdown, project proof status/feedback, assessment snapshot comparability notes, and Skill Defense summary.
   - **Blind vs. Résumé Demo**: Counterfactual FH-4 comparison table clearly labeled as simulated.
5. **Status History & Notifications**: Move candidates across `under_review`, `hold`, `shortlisted`, `interview`, or `rejected`. Every transition appends to `statusHistory` and emits a scoped notification.
6. **Company Verification Lifecycle**: Supports `not_submitted`, `pending`, `verified`, `more_info_required`, `rejected`, and `suspended` with Admin verification notes.
