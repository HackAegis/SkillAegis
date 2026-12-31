import type { CareerRoleDefinition } from '../types/domain';

/**
 * Extensible role and level catalogue taxonomy (schema seed reference).
 * Levels are role-specific — SDE levels are NOT forced onto non-SDE roles.
 */
export const ROLE_CATALOGUE_REFERENCE: CareerRoleDefinition[] = [
  {
    id: 'role-sde',
    slug: 'software-development-engineer',
    title: 'Software Development Engineer (SDE)',
    category: 'Engineering',
    summary: 'Problem solving, data structures, core CS fundamentals, clean code, and production engineering.',
    levels: [
      { id: 'lvl-sde-1', slug: 'sde-1', label: 'SDE-1', seniorityOrder: 1, description: 'Entry-level production coding, DSA fundamentals, debugging.' },
      { id: 'lvl-sde-2', slug: 'sde-2', label: 'SDE-2', seniorityOrder: 2, description: 'Independent feature ownership, API design, reliability.' },
      { id: 'lvl-sde-sr', slug: 'senior-sde', label: 'Senior SDE', seniorityOrder: 3, description: 'Architecture tradeoffs, distributed systems, mentoring.' },
      { id: 'lvl-sde-staff', slug: 'staff-engineer', label: 'Staff / Lead Engineer', seniorityOrder: 4, description: 'Cross-team technical strategy and systemic scale.' },
    ],
    coreSkills: ['Programming Fundamentals', 'Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'Testing'],
  },
  {
    id: 'role-frontend',
    slug: 'frontend-developer',
    title: 'Frontend Developer',
    category: 'Engineering',
    summary: 'Accessible responsive interfaces, state management, performance, and component architecture.',
    levels: [
      { id: 'lvl-fe-beg', slug: 'beginner', label: 'Beginner', seniorityOrder: 1, description: 'Semantic HTML, CSS layouts, core JavaScript.' },
      { id: 'lvl-fe-jr', slug: 'junior', label: 'Junior', seniorityOrder: 2, description: 'React/TypeScript UI composition and API integration.' },
      { id: 'lvl-fe-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 3, description: 'State architecture, WCAG accessibility, rendering perf.' },
      { id: 'lvl-fe-sr', slug: 'senior', label: 'Senior', seniorityOrder: 4, description: 'Design systems, observability, web platform depth.' },
    ],
    coreSkills: ['HTML & CSS', 'JavaScript / TypeScript', 'React', 'Accessibility (WCAG)', 'Performance', 'Testing'],
  },
  {
    id: 'role-backend',
    slug: 'backend-developer',
    title: 'Backend Developer',
    category: 'Engineering',
    summary: 'Scalable APIs, relational data modeling, authentication, queues, and service reliability.',
    levels: [
      { id: 'lvl-be-fnd', slug: 'foundation', label: 'Foundation', seniorityOrder: 1, description: 'HTTP fundamentals, SQL basics, CRUD APIs.' },
      { id: 'lvl-be-int', slug: 'intermediate', label: 'Intermediate', seniorityOrder: 2, description: 'Schema design, caching, auth boundaries, tests.' },
      { id: 'lvl-be-adv', slug: 'advanced', label: 'Advanced', seniorityOrder: 3, description: 'Concurrency, fault tolerance, distributed tracing.' },
    ],
    coreSkills: ['REST & API Design', 'SQL & Data Modeling', 'Authentication & Security', 'Caching', 'System Reliability'],
  },
  {
    id: 'role-fullstack',
    slug: 'full-stack-developer',
    title: 'Full Stack Developer',
    category: 'Engineering',
    summary: 'End-to-end delivery across accessible user interfaces, APIs, databases, and deployment.',
    levels: [
      { id: 'lvl-fs-jr', slug: 'junior', label: 'Junior', seniorityOrder: 1, description: 'End-to-end CRUD features with typed contracts.' },
      { id: 'lvl-fs-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 2, description: 'Full feature ownership, security rules, CI/CD.' },
      { id: 'lvl-fs-sr', slug: 'senior', label: 'Senior', seniorityOrder: 3, description: 'Architecture, trade-offs, cross-layer performance.' },
    ],
    coreSkills: ['Frontend Engineering', 'Backend APIs', 'Database Design', 'Security', 'Deployment'],
  },
  {
    id: 'role-aiml',
    slug: 'ai-ml-engineer',
    title: 'AI / ML Engineer',
    category: 'Data & AI',
    summary: 'Model evaluation, feature pipelines, applied NLP/vision, responsible deployment, and monitoring.',
    levels: [
      { id: 'lvl-ai-fnd', slug: 'foundation', label: 'Foundation', seniorityOrder: 1, description: 'Python, linear algebra basics, supervised models.' },
      { id: 'lvl-ai-int', slug: 'intermediate', label: 'Intermediate', seniorityOrder: 2, description: 'Evaluation harnesses, embeddings, pipeline reliability.' },
      { id: 'lvl-ai-adv', slug: 'advanced', label: 'Advanced', seniorityOrder: 3, description: 'Model serving, bias auditing, latency optimization.' },
    ],
    coreSkills: ['Python', 'Statistics & Probability', 'Model Evaluation', 'Feature Engineering', 'MLOps', 'Fairness Auditing'],
  },
  {
    id: 'role-data-scientist',
    slug: 'data-scientist',
    title: 'Data Scientist',
    category: 'Data & AI',
    summary: 'Hypothesis testing, predictive modeling, statistical inference, experimentation, and business storytelling.',
    levels: [
      { id: 'lvl-ds-jr', slug: 'junior', label: 'Junior', seniorityOrder: 1, description: 'Exploratory analysis, regression, classification basics.' },
      { id: 'lvl-ds-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 2, description: 'A/B testing, model validation, feature pipelines.' },
      { id: 'lvl-ds-sr', slug: 'senior', label: 'Senior', seniorityOrder: 3, description: 'Causal inference, experimental rigor, executive strategy.' },
    ],
    coreSkills: ['Python', 'Statistics & Probability', 'SQL', 'Machine Learning', 'Experiment Design', 'Data Storytelling'],
  },
  {
    id: 'role-data-analyst',
    slug: 'data-analyst',
    title: 'Data Analyst',
    category: 'Data & AI',
    summary: 'SQL exploration, spreadsheet rigor, metric definition, visualization, and decision storytelling.',
    levels: [
      { id: 'lvl-da-beg', slug: 'beginner', label: 'Beginner', seniorityOrder: 1, description: 'Descriptive stats, basic SQL joins, clean charts.' },
      { id: 'lvl-da-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 2, description: 'Window functions, cohort analysis, KPI QA.' },
      { id: 'lvl-da-sr', slug: 'senior', label: 'Senior', seniorityOrder: 3, description: 'Experiment design, causal caveats, stakeholder alignment.' },
    ],
    coreSkills: ['SQL', 'Data Cleaning', 'Statistical Reasoning', 'Visualization', 'Business Communication'],
  },
  {
    id: 'role-devops',
    slug: 'devops-engineer',
    title: 'DevOps Engineer',
    category: 'Infrastructure',
    summary: 'Containers, IaC, CI/CD pipelines, automation, observability, and incident response.',
    levels: [
      { id: 'lvl-do-fnd', slug: 'foundation', label: 'Foundation', seniorityOrder: 1, description: 'Linux CLI, Git workflows, basic Docker.' },
      { id: 'lvl-do-int', slug: 'intermediate', label: 'Intermediate', seniorityOrder: 2, description: 'CI/CD automation, Terraform basics, monitoring.' },
      { id: 'lvl-do-adv', slug: 'advanced', label: 'Advanced', seniorityOrder: 3, description: 'Multi-region resilience, zero-trust networking.' },
    ],
    coreSkills: ['Linux', 'Networking', 'Docker & Containers', 'CI/CD', 'Infrastructure as Code', 'Observability'],
  },
  {
    id: 'role-cloud',
    slug: 'cloud-engineer',
    title: 'Cloud Engineer',
    category: 'Infrastructure',
    summary: 'Cloud architecture, least-privilege IAM, serverless/compute sizing, networking, and cost governance.',
    levels: [
      { id: 'lvl-cl-fnd', slug: 'foundation', label: 'Foundation', seniorityOrder: 1, description: 'Core compute, storage, VPC basics, IAM hygiene.' },
      { id: 'lvl-cl-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 2, description: 'High-availability patterns, IaC, cost optimization.' },
      { id: 'lvl-cl-sr', slug: 'senior', label: 'Senior', seniorityOrder: 3, description: 'Multi-cloud reliability, security posture, FinOps.' },
    ],
    coreSkills: ['Cloud Architecture', 'IAM & Security', 'Networking', 'Infrastructure as Code', 'Observability', 'Cost Governance'],
  },
  {
    id: 'role-cyber',
    slug: 'cybersecurity-engineer',
    title: 'Cybersecurity Engineer',
    category: 'Quality & Security',
    summary: 'Threat modeling, OWASP mitigation, IAM reviews, secure coding, and incident triage.',
    levels: [
      { id: 'lvl-sec-jr', slug: 'junior', label: 'Junior', seniorityOrder: 1, description: 'OWASP Top 10, basic triage, security hygiene.' },
      { id: 'lvl-sec-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 2, description: 'AppSec reviews, SIEM correlation, threat modeling.' },
      { id: 'lvl-sec-exp', slug: 'expert', label: 'Expert', seniorityOrder: 3, description: 'Red/blue team leadership, security architecture.' },
    ],
    coreSkills: ['Threat Modeling', 'Web Security', 'IAM & Access Control', 'Cryptography Basics', 'Audit Logging'],
  },
  {
    id: 'role-qa',
    slug: 'qa-engineer',
    title: 'QA Engineer / Tester',
    category: 'Quality & Security',
    summary: 'Test strategy, boundary discovery, automation suites, accessibility checks, and regression gates.',
    levels: [
      { id: 'lvl-qa-fnd', slug: 'foundation', label: 'Foundation', seniorityOrder: 1, description: 'Test case design, bug reporting, exploratory QA.' },
      { id: 'lvl-qa-int', slug: 'intermediate', label: 'Intermediate', seniorityOrder: 2, description: 'Automated UI/API suites and CI integration.' },
      { id: 'lvl-qa-sr', slug: 'senior', label: 'Senior', seniorityOrder: 3, description: 'Release quality engineering and performance gates.' },
    ],
    coreSkills: ['Test Design', 'API Testing', 'Automation', 'Accessibility Checks', 'Defect Triage'],
  },
  {
    id: 'role-pm',
    slug: 'product-manager',
    title: 'Product Manager',
    category: 'Design & Product',
    summary: 'Problem discovery, prioritization, specification clarity, experimentation, and outcome ownership.',
    levels: [
      { id: 'lvl-pm-apm', slug: 'apm', label: 'Associate PM', seniorityOrder: 1, description: 'User research synthesis, spec writing, metric tracking.' },
      { id: 'lvl-pm-mid', slug: 'product-manager', label: 'Product Manager', seniorityOrder: 2, description: 'Roadmap ownership, trade-off decisions, launch execution.' },
      { id: 'lvl-pm-sr', slug: 'senior-pm', label: 'Senior PM', seniorityOrder: 3, description: 'Portfolio strategy, cross-functional alignment.' },
    ],
    coreSkills: ['Problem Framing', 'Prioritization', 'PRDs & Specs', 'Product Analytics', 'User Research'],
  },
  {
    id: 'role-uiux',
    slug: 'ui-ux-designer',
    title: 'UI / UX Designer',
    category: 'Design & Product',
    summary: 'Interaction architecture, typography, accessible systems, usability testing, and handoff fidelity.',
    levels: [
      { id: 'lvl-ux-jr', slug: 'junior', label: 'Junior', seniorityOrder: 1, description: 'Wireframes, responsive grids, basic components.' },
      { id: 'lvl-ux-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 2, description: 'Design systems, user testing, accessibility audits.' },
      { id: 'lvl-ux-sr', slug: 'senior', label: 'Senior', seniorityOrder: 3, description: 'Complex workflow architecture and design strategy.' },
    ],
    coreSkills: ['Information Architecture', 'Interaction Design', 'Accessibility', 'Prototyping', 'Usability Testing'],
  },
  {
    id: 'role-ba',
    slug: 'business-analyst',
    title: 'Business Analyst',
    category: 'Design & Product',
    summary: 'Process mapping, requirements elicitation, KPI modeling, and stakeholder clarity.',
    levels: [
      { id: 'lvl-ba-jr', slug: 'junior', label: 'Junior', seniorityOrder: 1, description: 'Requirement capture, process flowcharts, reporting.' },
      { id: 'lvl-ba-mid', slug: 'mid-level', label: 'Mid-Level', seniorityOrder: 2, description: 'Gap analysis, SQL validation, cost-benefit framing.' },
      { id: 'lvl-ba-sr', slug: 'senior', label: 'Senior', seniorityOrder: 3, description: 'Enterprise workflow redesign and governance.' },
    ],
    coreSkills: ['Requirements Analysis', 'Process Modeling', 'SQL Basics', 'Stakeholder Alignment', 'Reporting'],
  },
];

export const VERIFIED_RESEARCH_CITATIONS = [
  {
    stat: '13%',
    detail: 'Graduate unemployment in India (20.4% among graduate women)',
    source: 'NITI Aayog, reported by Business Today (August 2026)',
    url: 'https://www.businesstoday.in/india/story/only-8-25-graduates-in-jobs-matching-their-degrees-niti-aayog-report-flags-skills-gap-551623-2026-08-27',
  },
  {
    stat: '56.35%',
    detail: 'Overall graduate employability reported across surveyed roles',
    source: 'India Skills Report 2026 (Careers360)',
    url: 'https://news.careers360.com/india-skills-report-2026-employability-56-35-pc-ai-tools-digital-gig-economy-workforce-global-talent-hub',
  },
  {
    stat: '16,944',
    detail: 'Résumés tested across 1,412 job postings — mid-tier college labels gave no callback advantage over unranked colleges',
    source: 'Batheja, Hirshleifer & Kaur (2024), CEGA Working Paper WPS-245',
    url: 'https://escholarship.org/uc/item/67d0d1kv',
  },
  {
    stat: 'Tier-1 Filter',
    detail: 'Corporate recruitment practices reinforce a narrow hierarchy of graduate employability',
    source: 'Sadik & Brown (2019), Cardiff University',
    url: 'https://orca.cardiff.ac.uk/id/eprint/129590/',
  },
] as const;
