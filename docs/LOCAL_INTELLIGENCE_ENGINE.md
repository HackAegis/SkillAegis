# Local Intelligence Engine

All intelligent features in this phase run **100% locally in the browser** with zero LLM API calls or external AI dependencies. Every output is transparent, reproducible, and clearly labeled as deterministic computation or rule-based simulation.

## Implemented Algorithms (`src/services/intelligenceEngine.ts`)

1. **Deterministic Evaluation**: Exact grading for `mcq`, `true_false`, and `multi_select` questions; isolated JS Web Worker evaluation for supported JavaScript coding tasks.
2. **Provisional Rubric Scoring**: Normalized keyword matching for `short_answer`, `debugging`, `scenario`, and `sql` prompts. Marked as *provisional* and always open to human review.
3. **4-Criterion Skill Defense Evaluator (`evaluateSkillDefenseAttempt`)**: Computes weighted scores across `Conceptual Understanding` (30%), `Logical Consistency` (20%), `Technical Correctness` (35%), and `Trade-offs` (15%) using keyword coverage and reasoning indicators.
4. **Duplicate Question Detection (`findDuplicateQuestions`)**: Normalized token Jaccard similarity (default threshold `0.68`; Employer form warns live at `0.60`).
5. **Rule-Based Adaptive Selector (`selectNextAdaptiveQuestion`)**: Starts at `medium` difficulty and steps one tier up/down per response while preferring skill diversity across remaining items.
6. **Skill Gap Analyzer (`analyzeSkillGaps`)**: Separates **Estimated Proficiency %** from **Evidence Coverage %** and sorts gaps by prerequisite tier from the SkillGraph taxonomy.
7. **BiasLens & Counterfactual Analytics (`computeBiasAnalytics`)**: Computes score buckets, skill averages, and a simulated résumé-baseline vs. blind-skill rank comparison.

## Honest Classification

- **Real local computation**: MCQ/TF/multi-select scoring, Jaccard duplicate check, JS Web Worker execution, weighted FairScore math, IndexedDB persistence, Job Match scoring.
- **Rule-based simulation**: Adaptive difficulty stepping, SQL/Python/Java/C++ simulated checks, provisional keyword rubrics, Skill Defense follow-up scoring, WorkDNA timing heuristics.
- **Sample/demo data**: Pre-seeded jobs, candidate profiles, question bank, resources, notifications.
- **Future external integration**: Real LLM item generation/grading, remote code sandboxes, Bhashini translation APIs, official job feeds, server-side blind authorization.
