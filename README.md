# Skill-Aegis — Proof Over Pedigree (FH-4 Fair Hiring)

Skill-Aegis is an interactive, local-first demonstration of **skill-first, blind hiring** built for the GDG DIT × Incursion 2027 FH-4 problem statement. It pairs deterministic local intelligence engines (stored in browser IndexedDB with `localStorage` fallback) with optional **Firebase Auth-only Google Sign-In** (`src/firebase/authOnly.ts`, zero Firestore usage).

> **Important:** Skill-Aegis currently runs as a **functional demonstration**, not a production hiring platform. See [docs/SECURITY_AND_LIMITATIONS.md](docs/SECURITY_AND_LIMITATIONS.md) for the exact demo vs. production matrix.

## Quick Start

```bash
npm install
npm run dev      # Dev server on port 3000
npm test         # Run automated local engine & consistency tests (tsx)
npm run lint     # Strict TypeScript check (tsc --noEmit)
npm run build    # Production Vite build
```

## Workspaces & Routes
- **`/`** — Public marketing website (12 sections, interactive role explorer, FAQ)
- **`/app`** — Candidate Workspace (14 roles, adaptive/standard assessments, Coding Lab with Web Worker JS execution + fullscreen + local drafts, SkillGraph Explorer, Roadmap + offline learning notes, Skill Defense, Job Discovery + Job Details modal, Skill Passport + Public Profile Preview with visibility toggles)
- **`/company`** — Employer Workspace (Jobs CRUD, Assessment Builder, Question Bank + Jaccard duplicate warnings + CSV import, Anonymous Comparison Matrix, Evidence Cards, Counterfactual Blind vs. Résumé shortlist with selection explanations, Employer Trust Analytics)
- **`/reviewer`** — Reviewer Workspace (Blind WorkDNA queue, project evidence review lifecycle, 4-criterion Skill Defense grading, FairScore rubric override preserving original scores, appeals)
- **`/admin`** — Admin Console (Moderation, 6-state company verification, certificate revocation, BiasLens with small-sample suppression & role-wise performance, audit events, JSON backup/reset, Master Checklist)

## Prompt 3 Highlights
- **Multilingual UI (`EN` / `हिन्दी` / `मराठी`)** with centralized dictionary (`src/data/i18n.ts`) and persisted `PreferencesContext`.
- **Accessibility Preferences** popover (`Default`/`Large`/`XL` text size, High Contrast, Reduced Motion, Simplified Layout) preserving the approved royal-blue Light and obsidian-navy Dark themes.
- **Offline-Friendly Experience** via `public/sw.js` (production builds), `OfflineBanner`, persisted Coding Lab drafts, and local learning notes.
- **Automated Test Suite** in `tests/prompt3.test.ts` run via `npm test`.
- **Master Checklist** synced at `/Checklist.html` and `/public/Checklist.html` (`localStorage` key `skill_aegis_master_checklist_v1`).

## Documentation Index
- [User Guide](docs/USER_GUIDE.md)
- [Testing Guide](docs/TESTING_GUIDE.md)
- [Security & Limitations](docs/SECURITY_AND_LIMITATIONS.md)
- [Product Overview](docs/PRODUCT_OVERVIEW.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Demo Data Architecture](docs/DEMO_DATA_ARCHITECTURE.md)
- [Local Intelligence Engine](docs/LOCAL_INTELLIGENCE_ENGINE.md)
- [Assessment Engine](docs/ASSESSMENT_ENGINE.md)
- [SkillGraph & Roadmap](docs/SKILLGRAPH_AND_ROADMAP.md)
- [WorkDNA & Authenticity](docs/WORKDNA_AND_AUTHENTICITY.md)
- [FairScore Design](docs/FAIRSCORE_DESIGN.md)
- [Employer Workflows](docs/EMPLOYER_WORKFLOWS.md)
- [Job Matching Engine](docs/JOB_MATCHING_ENGINE.md)
