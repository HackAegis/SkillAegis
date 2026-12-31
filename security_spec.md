# Skill-Aegis — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Vault Isolation**: PII (`fullName`, `email`, `collegeName`, `cgpa`, `city`, `state`) lives exclusively in `/users/{userId}/private/identity`. Only the owner (`request.auth.uid == userId`) or a verified admin may read or write it. Verified employers and reviewers CANNOT read it.
2. **No Self-Assigned Roles**: On `/users/{userId}` creation, `role` MUST equal `'candidate'`. Users cannot update their own `role` or `anonymousRef`.
3. **Immutable Ownership & Timestamps**: `ownerId` / `userId` / `createdAt` never change after creation. `createdAt == request.time` on create; `updatedAt == request.time` on update.
4. **Blueprint Integrity**: `easyPct + mediumPct + hardPct + expertPct == 100`, `durationMinutes > 0`, `totalMarks > 0`, `0 <= passingThresholdPercent <= 100`.
5. **Terminal State Locking**: Once an `assessmentBlueprint` reaches `status == 'archived'`, only an admin can modify it.
6. **Immutable Audit Trail**: `/auditLogs/{logId}` cannot be updated or deleted by any client.
7. **ID Poisoning & Shadow Field Defense**: All document IDs validated via `isValidId()`, all strings have `.size()` caps, and create validates `hasAll` + `hasOnly` while update validates `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return `PERMISSION_DENIED`)
1. **Self-Assigned Admin**: Create `/users/u1` with `{ role: "admin" }`.
2. **Shadow Field Injection**: Create `/blindProfiles/SA-AB12` with extra field `{ isVerified: true }`.
3. **Identity Spoofing**: Create `/assessmentBlueprints/bp1` with `ownerId: "victimUid"`.
4. **Employer PII Leak**: Verified employer attempts `get` on `/users/candidateUid/private/identity`.
5. **Blanket List Scrape**: Non-admin executes unscoped `list` on `/blindProfiles` without `ownerId` filter.
6. **Unverified Admin Email Spoof**: Token with `email: "kartikyadav8625@gmail.com"` and `email_verified: false`.
7. **Timestamp Forgery**: Create `/blindProfiles/SA-CD34` with past client timestamp instead of `serverTimestamp()`.
8. **Difficulty Sum Fraud**: Create `/assessmentBlueprints/bp2` with `easyPct: 50, mediumPct: 50, hardPct: 50, expertPct: 0` (150%).
9. **Archived State Tamper**: Owner updates `/assessmentBlueprints/bpArchived` where existing `status == "archived"`.
10. **ID Poisoning**: Write to `/blindProfiles/<150-char string with spaces and $!>`.
11. **Value Poisoning**: Update `/assessmentBlueprints/bp1` with `{ title: 12345 }` or 5KB string.
12. **Audit Log Deletion**: Admin or user attempts `delete` on `/auditLogs/log1`.
