# Firebase Architecture — Skill-Aegis

**Decision:** Google Firebase is the sole backend platform for Skill-Aegis.

## Live Provisioned Services (Free Tier)

| Service | Purpose | Status |
| --- | --- | --- |
| Firebase Authentication | Google Sign-In (`signInWithPopup`) with `email_verified` write gating | Live |
| Cloud Firestore (Enterprise) | Primary document database (`ai-studio-skillaegis-cf46da94-6fad-4dfb-b04d-c6b30dfbbecf`) | Live |
| Firestore Security Rules | Eight-Pillar zero-trust rules enforcing Identity Vault segregation & immutability | Live & Deployed |
| Firestore Indexes | Composite indexes defined in `firestore.indexes.json` | Configured |
| Firebase Storage Rules | Default-deny rules protecting identity attachments and submission artifacts | Configured (`storage.rules`) |
| Firebase Hosting & Emulator Config | SPA rewrites and local emulator ports defined in `firebase.json` | Configured |

## Planned Services (Prompt 2 & Prompt 3)

| Service | Purpose | Notes |
| --- | --- | --- |
| Cloud Functions for Firebase | Trusted server-side operations, authorized identity reveal, notifications, AI proxy | Requires Blaze plan for outbound external API calls |
| Firebase App Check | Attestation against bots and abusive API traffic | Requires `VITE_FIREBASE_APP_CHECK_SITE_KEY` |
| Firebase Cloud Messaging | Optional push notifications for exam schedules & review updates | Phase 3 |
| Firebase Emulator Suite | Automated local testing of `firestore.rules.test.ts` and `storage.rules` | Ports preconfigured in `firebase.json` |

## Hard Boundaries

- **Never put Admin credentials or private API keys in `VITE_*`, `NEXT_PUBLIC_*`, or `EXPO_PUBLIC_*`.**
- **Never execute untrusted candidate code inside Cloud Functions.** Use a separately isolated container/microVM execution worker.
- **Keep the AI provider layer independent of Firebase.** Wrap Gemini and alternative providers behind server-side proxy interfaces validated against strict schemas.
- **Quota Efficiency (Enterprise Free Tier)**: Bound list queries with `limit(...)`, prefer one-time `getDoc`/`getDocs` over per-item listeners, and never write on keystrokes or inside `onSnapshot`.
