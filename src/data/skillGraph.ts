/**
 * Structured SkillGraph Taxonomy with explicit prerequisite relationships & subskills.
 * Connects Roles -> Skills -> Prerequisites -> Subskills for dependency-aware roadmaps
 * and visual exploration.
 */

export interface SkillNode {
  id: string;
  skill: string;
  category: string;
  subskills: string[];
  prerequisites: string[]; // skill names
  tier: 0 | 1 | 2; // 0 = foundational, 1 = core, 2 = advanced
}

export const ROLE_SKILL_GRAPHS: Record<string, SkillNode[]> = {
  'role-frontend': [
    { id: 'fe-html', skill: 'HTML & CSS', category: 'Foundation', subskills: ['Semantic HTML', 'CSS Grid / Flexbox', 'Responsive Layouts'], prerequisites: [], tier: 0 },
    { id: 'fe-js', skill: 'JavaScript / TypeScript', category: 'Core', subskills: ['Async/Await', 'Closures & Scope', 'Types & Generics'], prerequisites: ['HTML & CSS'], tier: 0 },
    { id: 'fe-a11y', skill: 'Accessibility (WCAG)', category: 'Quality', subskills: ['Keyboard Nav', 'ARIA Landmarks', 'Color Contrast'], prerequisites: ['HTML & CSS'], tier: 1 },
    { id: 'fe-react', skill: 'React', category: 'Framework', subskills: ['Hooks', 'State Architecture', 'Reconciliation & Keys'], prerequisites: ['JavaScript / TypeScript'], tier: 1 },
    { id: 'fe-perf', skill: 'Performance', category: 'Systems', subskills: ['Code Splitting', 'Image Compression', 'Low-Bandwidth Caching'], prerequisites: ['React'], tier: 2 },
    { id: 'fe-test', skill: 'Testing', category: 'Quality', subskills: ['Unit Tests', 'Async Debugging', 'AbortController'], prerequisites: ['React', 'JavaScript / TypeScript'], tier: 2 },
  ],
  'role-sde': [
    { id: 'sde-prog', skill: 'Programming Fundamentals', category: 'Foundation', subskills: ['Control Flow', 'Complexity Basics', 'Modularity'], prerequisites: [], tier: 0 },
    { id: 'sde-oop', skill: 'OOP', category: 'Foundation', subskills: ['Encapsulation', 'Composition', 'Interfaces'], prerequisites: ['Programming Fundamentals'], tier: 0 },
    { id: 'sde-dsa', skill: 'Data Structures & Algorithms', category: 'Core', subskills: ['Hash Maps', 'Trees & Graphs', 'Dynamic Programming'], prerequisites: ['Programming Fundamentals'], tier: 1 },
    { id: 'sde-dbms', skill: 'DBMS', category: 'Systems', subskills: ['Normalization', 'Indexes', 'ACID Transactions'], prerequisites: ['Programming Fundamentals'], tier: 1 },
    { id: 'sde-os', skill: 'Operating Systems', category: 'Systems', subskills: ['Processes & Threads', 'Deadlocks', 'Memory'], prerequisites: ['Programming Fundamentals'], tier: 1 },
    { id: 'sde-net', skill: 'Computer Networks', category: 'Systems', subskills: ['HTTP & TLS', 'REST Idempotency', 'Latency'], prerequisites: ['Operating Systems'], tier: 2 },
    { id: 'sde-test', skill: 'Testing', category: 'Quality', subskills: ['Boundary Cases', 'Regression Suites'], prerequisites: ['Data Structures & Algorithms', 'OOP'], tier: 2 },
  ],
  'role-data-analyst': [
    { id: 'da-clean', skill: 'Data Cleaning', category: 'Foundation', subskills: ['Missing Values', 'Outliers', 'Deduplication'], prerequisites: [], tier: 0 },
    { id: 'da-sql', skill: 'SQL', category: 'Core', subskills: ['Joins', 'Aggregations', 'Window Functions'], prerequisites: ['Data Cleaning'], tier: 1 },
    { id: 'da-stat', skill: 'Statistical Reasoning', category: 'Core', subskills: ['Distributions', 'Mean vs Median', 'Hypothesis Checks'], prerequisites: ['Data Cleaning'], tier: 1 },
    { id: 'da-viz', skill: 'Visualization', category: 'Communication', subskills: ['Metric Clarity', 'Cohort Charts'], prerequisites: ['SQL', 'Statistical Reasoning'], tier: 2 },
    { id: 'da-comm', skill: 'Business Communication', category: 'Communication', subskills: ['Caveat Reporting', 'Decision Narratives'], prerequisites: ['Visualization'], tier: 2 },
  ],
  'role-backend': [
    { id: 'be-api', skill: 'REST & API Design', category: 'Foundation', subskills: ['Status Codes', 'Pagination', 'Versioning'], prerequisites: [], tier: 0 },
    { id: 'be-sql', skill: 'SQL & Data Modeling', category: 'Core', subskills: ['Schemas', 'Indexes', 'Aggregates'], prerequisites: ['REST & API Design'], tier: 1 },
    { id: 'be-auth', skill: 'Authentication & Security', category: 'Quality', subskills: ['Least Privilege', 'IDOR Prevention', 'Input Validation'], prerequisites: ['REST & API Design'], tier: 1 },
    { id: 'be-cache', skill: 'Caching', category: 'Systems', subskills: ['TTL', 'Invalidation'], prerequisites: ['SQL & Data Modeling'], tier: 2 },
    { id: 'be-rel', skill: 'System Reliability', category: 'Systems', subskills: ['Retries', 'Rate Limiting', 'Audit Logs'], prerequisites: ['Authentication & Security', 'Caching'], tier: 2 },
  ],
};

export function getSkillGraphForRole(roleId: string, fallbackSkills: string[]): SkillNode[] {
  if (ROLE_SKILL_GRAPHS[roleId]) return ROLE_SKILL_GRAPHS[roleId];
  return fallbackSkills.map((skill, idx) => ({
    id: `${roleId}-sk-${idx}`,
    skill,
    category: idx < 2 ? 'Foundation' : idx < 4 ? 'Core' : 'Applied',
    subskills: [`${skill} basics`, `${skill} practical usage`],
    prerequisites: idx > 0 ? [fallbackSkills[idx - 1]] : [],
    tier: idx < 2 ? 0 : idx < 4 ? 1 : 2,
  }));
}
