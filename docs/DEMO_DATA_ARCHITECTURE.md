# Demo Data Architecture

## Hybrid Persistence Model

- **Authentication (Google Login Only)**: Lightweight Firebase Auth helper (`src/firebase/authOnly.ts`) provides optional Google Sign-In (`hackaegis-certi-auth`). Zero Firestore reads or writes are performed.
- **Application Data (100% Local)**: All users, profiles, companies, questions, rubrics, assessments, attempts, submissions, WorkDNA events, roadmaps, jobs, applications (`statusHistory`), Skill Defense attempts, certificates (`expiresAt`, `revocationReason`), review cases, audit events, and cross-role `notifications` persist in IndexedDB (`skill_aegis_demo_db` v1) with a `localStorage` fallback.
- **Master Checklist (`Checklist.html`)**: Persisted independently under `localStorage` key `skill_aegis_master_checklist_v1` so resetting demo records never wipes checklist progress.

## Schema Compatibility

Optional fields added in Prompt 2 (`notifications`, `statusHistory`, `evidenceStatus`, `assessmentSnapshot`, `criterionBreakdown`, `expiresAt`, `revocationReason`) are read defensively so existing browser databases hydrate without migration failures.

## Privacy Caveat

Blind evaluation, RBAC route guards, and local audit trails are enforced in the frontend for interactive demonstration only. Production deployment requires trusted server-side enforcement (e.g., Cloud Functions / API proxy + database security rules).
