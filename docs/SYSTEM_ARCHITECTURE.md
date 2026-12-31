# System Architecture — Skill-Aegis (Firebase-Only)

## Repository Layout (Prompt 1.5)

```
/
├── Checklist.html                        # Standalone persistent master tracker
├── public/Checklist.html                 # Same tracker served at /Checklist.html
├── firebase.json                         # Hosting, Firestore, Storage, Emulators
├── firebase-blueprint.json               # Intermediate data schema blueprint (IR)
├── firestore.rules                       # Eight-Pillar hardened Firestore rules
├── firestore.indexes.json                # Composite Firestore indexes
├── storage.rules                         # Hardened Firebase Storage rules
├── security_spec.md                      # Phase 0 invariants & Dirty Dozen specs
├── firestore.rules.test.ts               # Dirty Dozen test matrix
├── docs/                                 # 9 architecture & product specifications
└── src/
    ├── firebase/
    │   ├── client.ts                     # Explicit Firestore DB ID, Auth, error handler
    │   ├── FirebaseProvider.tsx          # Auth readiness gate & Google Sign-In
    │   └── repository.ts                 # Validated, quota-efficient Firestore CRUD
    ├── types/domain.ts                   # Shared TypeScript models
    ├── config/
    │   ├── environment.ts                # Firebase-only integration boundary registry
    │   └── catalog.ts                    # Extensible 12-role taxonomy & citations
    ├── services/boundaries.ts            # Service contracts & blueprint validator
    ├── data/
    │   ├── i18n.ts                       # Starter en / hi / mr localization
    │   └── checklistData.ts              # Master checklist (29 modules)
    └── components/
        ├── common/                       # FoundationUI, AccessViews, ErrorBoundary
        ├── public/PublicWebsite.tsx      # 12-section public marketing website (/)
        ├── workspaces/ReviewerWorkspace.tsx # Internal reviewer workspace (/reviewer)
        └── shells/                       # Candidate (/app), Employer (/company),
                                          # Admin (/admin), Architecture, Checklist
```

## Target Production Stack

- **Web**: React/TypeScript (future Next.js migration optional if SSR needed), Monaco Editor for desktop coding workspace, Firebase Web SDK.
- **Mobile**: Expo / React Native with Expo Router (deferred Phase 3), Firebase SDK, Expo-compatible offline storage.
- **Backend**: Google Firebase (Auth, Cloud Firestore, Storage, Cloud Functions, App Check, Hosting, Cloud Messaging).
- **AI Layer**: Provider-independent server-side adapter (Gemini default) kept separate from client code.
- **Code Execution**: Dedicated isolated sandbox worker outside Cloud Functions and main server.

## Platform Differences (Web vs. Expo Mobile)

- Firestore offline cache works out of the box on web IndexedDB in supported browsers; Expo requires explicit local persistence and sync queue logic.
- Google Sign-In uses `signInWithPopup` on web and native OAuth / Expo Auth Session flow on mobile.
- Desktop coding workspace (Monaco Editor) targets web; mobile focuses on roadmaps, learning, short tasks, results, and Skill Passport.
