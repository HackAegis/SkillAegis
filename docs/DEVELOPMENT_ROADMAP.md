# Development Roadmap — Skill-Aegis (Firebase-Only)

`Checklist.html` (root and mirrored at `public/Checklist.html`) is the single persistent tracker across all prompts.

## Phase 1 — Prompt 1 (Completed)
- Foundation setup, dual light/dark themes (white & royal blue / obsidian navy & electric blue), extensible 12-role catalogue, documentation suite, and persistent `Checklist.html`.

## Phase 1.5 — Architecture Correction & UX Refinement (Completed)
- Removed all obsolete Supabase files, references, and env placeholders.
- Consolidated 100% on **Google Firebase** (`Auth`, `Cloud Firestore`, `Storage Rules`, `Indexes`, `Hosting`, `Emulator Config`).
- Separated application into 5 distinct experiences: Public Website (`/`), Candidate (`/app`), Employer (`/company`), Reviewer (`/reviewer`), and Admin (`/admin`).
- Added `AuthLoadingScreen`, `AccessDeniedScreen`, and friendly product terminology mapping.
- Updated `README.md`, 6 existing docs, added 3 new docs (`FIREBASE_ARCHITECTURE.md`, `NAVIGATION_AND_UX.md`, `ROLE_BASED_ACCESS.md`), and synced `Checklist.html`.

## Phase 2 — Prompt 2: Core Platform Implementation
- Add Cloud Functions / server-side API proxy for AI drafting, notifications, and authorized identity reveal.
- Enable Firebase App Check and automated Emulator Suite rule tests.
- Build full Candidate Learning Roadmaps and verified free resource discovery.
- Build Employer Question Bank CRUD (manual entry, CSV/XLSX bulk import, AI draft review workflow).
- Build server-authoritative assessment delivery with approved-pool randomization.
- Connect isolated code execution sandbox and Monaco Editor desktop workspace.
- Capture Verified Work Evidence events and human review adjudication flow.

## Phase 3 — Prompt 3: Intelligence, Fairness, Accessibility & Launch
- Adaptive assessment routing (optional per blueprint).
- Skill Defense follow-up questions and formal appeals polish.
- Skill Passport with QR verification endpoint & Skill Connections graph.
- Fairness Insights & FH-4 Counterfactual Shortlist (blind vs. résumé baseline).
- Bhashini / Indic voice assistance and validated Hindi/Marathi assessment translations.
- Low-bandwidth offline draft sync (web + Expo mobile companion).
- Official API Job Discovery engine & optional Rings RP-4 connector.
- Tier-2 city pilot playbook (100 candidates, 5 employers) & production hardening.
