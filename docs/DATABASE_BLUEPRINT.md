# Database Blueprint — Skill-Aegis (Cloud Firestore)

**Primary Database:** Cloud Firestore Enterprise (`ai-studio-skillaegis-cf46da94-6fad-4dfb-b04d-c6b30dfbbecf`) in project `hackaegis-certi-auth`.

Unlike relational databases, Firestore models collections and subcollections for predictable query patterns, strict security boundaries, and bounded document sizes (1MB max per document; zero unbounded arrays).

## Active Collections (Synchronized with `firebase-blueprint.json` & `firestore.rules`)

| Path | Purpose | Security Boundary | Key / Pattern |
| --- | --- | --- | --- |
| `/users/{userId}` | Non-PII account metadata, role (`candidate` enforced on self-create), `anonymousRef`, language | Auth / RBAC | Firebase Auth UID |
| `/users/{userId}/private/identity` | **Privacy-protected candidate identity** (`fullName`, `email`, `collegeName`, `city`, `state`, `graduationYear`, `cgpa`) | **Strict PII Split Collection** | `docId == 'identity'` · Owner/Admin ONLY |
| `/blindProfiles/{anonymousRef}` | PII-free target role, level, and accessibility preferences | Blind Evaluation | `^SA-[A-Z0-9]{4,12}$` · bound to user's own `anonymousRef` |
| `/assessmentBlueprints/{blueprintId}` | Role blueprints enforcing positive duration/marks and `easy+medium+hard+expert == 100` | Employer / Platform | Owner (non-archived) or Admin |
| `/staffRoles/{uid}` | Admin-assigned verified `employer` / `reviewer` role records | RBAC Lookup | Admin write only |
| `/admins/{uid}` | Trusted admin marker documents | Admin Lookup | Admin write only |
| `/auditLogs/{logId}` | Immutable append-only audit trail (`update`/`delete` denied) | Governance | Verified create · Admin read |

## Composite Indexes (`firestore.indexes.json`)
- `assessmentBlueprints`: `(ownerId ASC, status ASC, updatedAt DESC)`
- `blindProfiles`: `(targetRoleId ASC, targetLevelId ASC, updatedAt DESC)`
- `auditLogs`: `(entityType ASC, createdAt DESC)`

## Planned Phase 2 / Phase 3 Collections
- `companies/{companyId}` (verification metadata, domain check)
- `careerRoles/{roleId}` & `skills/{skillId}` (catalogue & prerequisite references)
- `questionBanks/{bankId}/questions/{questionId}` (versioned, employer-approved pools)
- `assessments/{assessmentId}/sessions/{sessionId}` (server timestamps, locked submissions)
- `submissions/{submissionId}/evidence/{eventId}` (Verified Work Evidence events)
- `reviewCases/{caseId}` & `appeals/{appealId}` (human review adjudication)
- `fairResults/{resultId}` & `certificates/{certId}` (Assessment Results & Skill Passport)
- `jobListings/{jobId}` & `shortlists/{shortlistId}` (official provenance & blind shortlists)
- `identityReveals/{revealId}` (Cloud Function–only authorized reveal records)

## Consistency & Denormalization Strategy
- Keep frequently updated status counters compact and avoid copying PII into blind collections.
- Enforce `request.time` server timestamps on every `create`/`update`.
- Keep all growing lists inside subcollections rather than unbounded document arrays.
