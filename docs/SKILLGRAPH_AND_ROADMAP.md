# SkillGraph & Learning Roadmap

`src/data/skillGraph.ts` models role competencies as a 3-tier dependency taxonomy:

- **Tier 0 · Foundations** (no or early prerequisites)
- **Tier 1 · Core Capabilities** (depend on Tier 0 skills)
- **Tier 2 · Applied & Systems** (depend on Tier 0/1 skills)

Curated graphs are defined for `role-frontend`, `role-sde`, `role-data-analyst`, and `role-backend`. Other roles in the 14-role catalog automatically fall back to a sequential 3-tier graph built from their `coreSkills`.

## Separating Proficiency from Evidence Coverage

In `analyzeSkillGaps()` and `SkillGraphExplorer.tsx`:

- **Assessment-backed skills** carry high evidence coverage reflecting real submitted questions.
- **Project-linked skills** receive partial evidence coverage (`~45%`) and remain marked *unverified*.
- **Manual self-listed skills** receive a capped estimate (`38%`) and low evidence coverage (`15%`) — they are **never** marked verified.

## Dependency-Aware Roadmap

`generateLearningRoadmap()` orders topics so foundational prerequisites surface earlier, tracks completion checkboxes persistently, attaches curated resource IDs, and refreshes automatically whenever a candidate submits a new assessment.
