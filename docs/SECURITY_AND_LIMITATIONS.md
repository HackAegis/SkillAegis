# Skill-Aegis — Security & Limitations

> **Honest Scope Notice:** Skill-Aegis is currently delivered as a **local-first functional demonstration** paired with optional Firebase Auth-only Google Sign-In (`src/firebase/authOnly.ts`, zero Firestore reads/writes). It is **not** a production-certified hiring platform.

## 1. What Works Locally Today
- **Client-side route separation:** `/`, `/app`, `/company`, `/reviewer`, and `/admin` restrict demo navigation by active role.
- **Anonymous blind UI:** Candidate names, college names, CGPA, and contact details stay masked in Employer blind views, Comparison Matrix, and Evidence Cards until an audited Reveal action runs.
- **Isolated JavaScript Web Worker:** In-browser JS practice runs inside a dedicated Web Worker with timeout protection and no DOM/network access.
- **URL validation & safe rendering:** Project links validate `http://` or `https://` protocols; React escapes user input by default without raw HTML injection.
- **Accessibility & offline prefs:** Saved strictly in browser `localStorage` (`skill_aegis_preferences_v1`, `skill_aegis_learning_notes_v1:*`, `skill_aegis_code_draft_v1:*`).

## 2. Explicit Demo Limitations (Not Production-Ready)
| Area | Current Demo Reality | Production Requirement |
| --- | --- | --- |
| Authentication & RBAC | Local demo hash & client-side role guards (plus optional Google Auth-only login) | Server-issued JWT/session cookies, custom claims, server-side authorization checks |
| Blind Hiring Privacy | Enforced in React UI over IndexedDB | Field-level server redaction via separate database collections & Cloud Functions |
| Data Persistence | Browser IndexedDB (`localStorage` fallback) | Server-authoritative relational/document database with backups & encryption |
| AI & Grading | Deterministic rule-based local engine | Audited server-side AI gateway with human-in-the-loop oversight & validation |
| Coding Sandbox | Isolated JS Web Worker; other languages simulated | Containerized remote execution sandbox (hidden test cases stored server-side) |
| Audit Trail | Local append-only array in IndexedDB | Immutable, append-only server log storage with cryptographic integrity |
| Certificates | Non-official demo IDs & local QR preview | Cryptographically signed verifiable credentials with public revocation registry |
| BiasLens & Analytics | Small synthetic cohort (`n < 5` suppression notice) | Legally reviewed large-cohort fairness auditing without inferring protected traits |
| Offline Exams | Offline learning notes & drafts only | Timed official exams require continuous server proctoring/validation |
| Job Listings | Sample synthetic/demo job postings | Verified employer integrations or licensed job APIs |
| Indian Languages | Localized UI shell (EN / HI / MR) | Professionally translated & psychometrically validated assessment items |

## 3. Privacy Principle
Skill-Aegis **never** infers gender, caste, religion, disability, or other protected demographic attributes from candidate names, colleges, or locations. Counterfactual shortlist comparisons use only explicit synthetic demo metadata (college tier, CGPA) and demonstrated task scores to illustrate the FH-4 problem statement.
