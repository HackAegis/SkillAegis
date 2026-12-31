# Security Architecture — Skill-Aegis (Firebase-Only)

## Core Principles

1. **Honest Limits**: No platform guarantees zero cheating. Security layers verification, task design, and human review.
2. **No AI-Text Detector Verdicts**: Automated AI-text detectors never serve as sole proof of misconduct.
3. **No Image Prompt-Injection Reliance**: Hidden prompt text inside images is not a dependable defense.
4. **Privacy-Respecting Evidence**: No covert recordings, invasive keystroke logging, or unrelated personal data collection.
5. **Zero Client Secrets**: Firebase Admin credentials, AI API keys, email keys, and sandbox tokens stay strictly server-side.
6. **Backend-Enforced Authorization**: Frontend route guards improve UX; `firestore.rules`, `storage.rules`, and future Cloud Functions enforce real security.

## Identity Vault Split-Collection Isolation

- Personal identity lives exclusively in `/users/{userId}/private/identity`.
- `firestore.rules` restricts read/write strictly to `isOwner(userId) || isAdmin()`. Verified employers and reviewers are **denied** access.
- `/blindProfiles/{anonymousRef}` contains zero PII and requires `get(/databases/$(database)/documents/users/$(request.auth.uid)).data.anonymousRef == anonymousRef` on creation.
- Post-shortlist identity reveal will run exclusively through a trusted Cloud Function with explicit stage verification, candidate consent, and immutable `/auditLogs` recording.

## Eight Pillars in `firestore.rules`

1. Default-deny catch-all at root.
2. Validation blueprints (`isValidUserAccount`, `isValidIdentityVault`, `isValidBlindProfile`, `isValidAssessmentBlueprint`, `isValidStaffRole`, `isValidAdminRecord`, `isValidAuditLog`) called on both `create` and `update`.
3. Path variable regex & length validation (`isValidId`, `isValidAnonRef`).
4. Action-based updates with `affectedKeys().hasOnly(...)`.
5. Terminal state locking on `archived` assessment blueprints.
6. Split-collection PII isolation + `email_verified == true` checks (`isBootstrappedAdmin` rejects unverified email spoofs).
7. Immutable `ownerId`, `userId`, `anonymousRef`, and `createdAt` fields + strict `request.time` timestamps.
8. Scoped `allow list` rules (no blanket `isSignedIn()` reads).

## Storage Security (`storage.rules`)

- Default-deny catch-all.
- `/identityVault/{uid}/{fileName}`: verified owner only, max 5MB PDF/image.
- `/submissions/{uid}/{assessmentId}/{fileName}`: verified owner only, max 10MB.

## Additional Firebase Hardening (Prompt 2/3)
- Enable Firebase **App Check** for client attestation.
- Run **Firebase Emulator Suite** tests against `firestore.rules.test.ts` before major rule updates.
- Isolate candidate code execution outside Cloud Functions in a dedicated sandbox worker.
