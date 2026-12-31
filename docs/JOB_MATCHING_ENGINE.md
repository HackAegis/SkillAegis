# Job Matching Engine

`matchJobsForCandidate()` in `src/services/intelligenceEngine.ts` ranks published sample jobs deterministically from candidate profile skills, project skills, and verified assessment breakdowns.

## Scoring Weights

- **Required Skill Overlap**: up to `65` points (`matched / total`).
- **Target Role Alignment**: `+15` points when the job matches `profile.targetRoleId`.
- **Verified Assessment Bonus**: `+20` points when best role score meets `job.minScorePercent`, or `+8` points if an attempt exists below the threshold.

Total match score is capped at `100%`.

## Eligibility & Discovery Controls

- Checks `minExperienceYears` and `minScorePercent` with explicit human-readable `eligibilityReasons`.
- Candidate Opportunities view supports live **Search**, **Work Mode** (`Remote | Hybrid | On-site`), **Eligible Only** toggle, and sorting by **Best Match**, **Soonest Deadline**, or **Newest**.
- All job postings are clearly tagged as **Sample Job Listings** with optional `deadline` and `sourceUrl` reference fields. No unauthorized scraping is used.
