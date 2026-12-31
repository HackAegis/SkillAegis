# Role-Based Access Control (RBAC) — Skill-Aegis

## Roles

1. **`candidate`** (default on signup): Accesses `/app` only. Can read/write own `/users/{uid}` language preference, `/users/{uid}/private/identity`, and `/blindProfiles/{anonymousRef}`. Cannot self-promote to `employer`, `reviewer`, or `admin`.
2. **`employer`** (admin-verified via `/staffRoles/{uid}`): Accesses `/company`. Can create and manage own non-archived assessment blueprints and read PII-free `/blindProfiles`. **Strictly denied** read access to `/users/{uid}/private/identity`.
3. **`reviewer`** (admin-verified via `/staffRoles/{uid}`): Accesses `/reviewer`. Inspects anonymous evidence and submission verification cases. **Strictly denied** access to `/users/{uid}/private/identity`.
4. **`admin`** (bootstrapped verified admin or `/admins/{uid}`): Accesses `/admin` plus internal preview switch to `/reviewer`, `/company`, and `/app`. Manages role assignments, moderation, and reads immutable `/auditLogs`.

## Defense-in-Depth Enforcement

- **Frontend guards** (`src/App.tsx`): Prevent accidental navigation, render loading state during auth check, and display `AccessDeniedScreen` when unauthorized.
- **Database rules** (`firestore.rules`): Actual authoritative enforcement. Even if a user bypasses the React UI, Firestore denies unauthorized reads/writes, shadow fields, self-assigned roles, unverified email spoofing, and mutations to archived blueprints or audit logs.
- **Storage rules** (`storage.rules`): Restricts identity uploads and submission artifacts to verified owners.
- **Planned Server-Side Functions** (Prompt 2): Post-shortlist identity reveal and high-impact role changes will run exclusively through trusted Cloud Functions using the Firebase Admin SDK.
