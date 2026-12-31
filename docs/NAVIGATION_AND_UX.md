# Navigation and UX Architecture — Skill-Aegis

## Core UX Correction (Prompt 1.5)

Skill-Aegis must feel like a polished product, not an internal engineering console. Internal architecture terms, ops roles, and backend modules are hidden from public and candidate navigation.

## Five Separate Experiences

| Route | Audience | Navigation Items |
| --- | --- | --- |
| `/` | Public Website | Home, Explore Skills, How It Works, For Companies, Resources, Get Started |
| `/app` | Candidate | Dashboard, Explore Roles, My Learning, Assessments, Certifications, Skill Passport, Opportunities, Profile |
| `/company` | Employer | Dashboard, Jobs, Assessments, Question Bank, Candidates, Shortlists, Reports, Company Settings |
| `/reviewer` | Reviewer (Internal) | Assigned Cases, Candidate Evidence, Submission Inspection, Skill Defense, Review Decisions, Appeals |
| `/admin` | Admin (Internal) | User Management, Company Verification, Moderation, Platform Monitoring, Security & Audit, Fairness Insights, Integrations, Firebase Architecture, Master Checklist |

## Mobile Candidate Navigation

On narrow viewports, the Candidate workspace renders a compact bottom thumb navigation bar (`Home`, `Learn`, `Tests`, `Passport`, `Jobs`) keeping sticky chrome under 15% of viewport height with >=44px touch targets.

## Friendly Terminology Mapping

| Internal Technical Concept | User-Facing Product Label |
| --- | --- |
| FairScore Engine | Assessment Results |
| WorkDNA | Verified Work Evidence |
| SkillGraph | Skill Connections |
| Authenticity Engine | Submission Verification |
| Identity Vault | Privacy-protected candidate identity |
| BiasLens | Fairness Insights |

## Loading & Error Discipline

- While Firebase Auth state initializes on protected routes, render `AuthLoadingScreen` so unauthorized navigation never flickers.
- Unauthorized route visits display `AccessDeniedScreen` with clear next steps.
