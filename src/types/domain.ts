/**
 * Skill-Aegis — Shared Domain Types (Foundation)
 * Keeps blind evaluation models strictly decoupled from Identity Vault records.
 */

export type UserRole = 'candidate' | 'employer' | 'reviewer' | 'admin';

export type SupportedLanguage = 'en' | 'hi' | 'mr';

export type ThemeMode = 'light' | 'dark';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export type ApprovalStatus =
  | 'draft'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'archived';

/**
 * Technical skill score and authenticity status MUST remain separate.
 * Ambiguous and Conflicting statuses require human review and support appeals.
 */
export type AuthenticityStatus = 'consistent' | 'ambiguous' | 'conflicting';

export type CandidateJourneyType =
  | 'beginner_learning'
  | 'direct_certification'
  | 'company_assessment';

export type AssessmentQuestionType =
  | 'mcq'
  | 'coding'
  | 'sql'
  | 'debugging'
  | 'short_answer'
  | 'system_design'
  | 'case_study'
  | 'explain_your_work';

export type CodeLanguage =
  | 'java'
  | 'python'
  | 'c'
  | 'cpp'
  | 'javascript'
  | 'typescript'
  | 'sql';

export type JobVerificationBadge =
  | 'source_verified'
  | 'employer_verified'
  | 'eligibility_matched'
  | 'needs_manual_verification'
  | 'expired_or_unavailable';

export type IntegrationStatus =
  | 'configured'
  | 'pending_credentials'
  | 'blocked'
  | 'optional_not_configured';

/**
 * Sensitive PII record — stored strictly inside Identity Vault.
 * Never passed to scoring engines or initial employer shortlist views.
 */
export interface IdentityVaultRecord {
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  collegeName?: string;
  graduationYear?: number;
  cgpa?: number;
  city?: string;
  state?: string;
}

/**
 * Anonymous candidate representation used during evaluation and blind shortlisting.
 */
export interface BlindCandidateProfile {
  anonymousRef: `SA-${number}`;
  targetRoleId: string;
  targetLevelId: string;
  preferredLanguage: SupportedLanguage;
  accessibilityPreferences: {
    highContrast: boolean;
    voiceAssistance: boolean;
    lowBandwidthMode: boolean;
  };
}

export interface CareerRoleLevel {
  id: string;
  slug: string;
  label: string;
  seniorityOrder: number;
  description: string;
}

export interface CareerRoleDefinition {
  id: string;
  slug: string;
  title: string;
  category: 'Engineering' | 'Data & AI' | 'Infrastructure' | 'Quality & Security' | 'Design & Product';
  summary: string;
  levels: CareerRoleLevel[];
  coreSkills: string[];
}

export interface QuestionMetadata {
  id: string;
  roleId: string;
  levelId: string;
  skillId: string;
  subtopic: string;
  difficulty: DifficultyLevel;
  questionType: AssessmentQuestionType;
  expectedMinutes: number;
  marks: number;
  evaluationMethod: 'automated_test' | 'rubric_manual' | 'hybrid';
  languageAvailability: SupportedLanguage[];
  source: 'employer_uploaded' | 'platform_curated' | 'ai_suggested';
  version: number;
  approvalStatus: ApprovalStatus;
}

export interface AssessmentBlueprint {
  id: string;
  title: string;
  journeyType: CandidateJourneyType;
  roleId: string;
  levelId: string;
  companyId?: string;
  durationMinutes: number;
  totalMarks: number;
  passingThresholdPercent: number;
  randomizeOrder: boolean;
  useApprovedPoolOnly: boolean;
  difficultyDistribution: Record<DifficultyLevel, number>;
  version: number;
  status: ApprovalStatus;
}

export interface EvidenceSummary {
  anonymousRef: `SA-${number}`;
  technicalScorePercent: number | null;
  authenticityStatus: AuthenticityStatus | null;
  humanReviewRequired: boolean;
  workDnaEventsCount: number;
  explainYourWorkCompleted: boolean;
  ringsRp4Linked: boolean;
}

export interface IntegrationBoundary {
  id: string;
  name: string;
  purpose: string;
  ownerLayer: 'backend' | 'worker' | 'external_api' | 'ai_gateway';
  phase: 'Phase 2' | 'Phase 3';
  status: IntegrationStatus;
  envKeysRequired: string[];
  blockerNote: string;
}

/**
 * Master Checklist Tracker Schema (shared between Checklist.html and in-app view).
 */
export type ChecklistStatus =
  | 'NOT STARTED'
  | 'IN PROGRESS'
  | 'COMPLETED'
  | 'BLOCKED'
  | 'DEFERRED';

export type ChecklistPriority = 'P0' | 'P1' | 'P2' | 'P3';

export type ChecklistPhase = 'Phase 1' | 'Phase 2' | 'Phase 3';

export interface ChecklistTask {
  id: string;
  module: string;
  feature: string;
  subfeature: string;
  description: string;
  priority: ChecklistPriority;
  phase: ChecklistPhase;
  status: ChecklistStatus;
  dependencies: string[];
  acceptanceCriteria: string;
  notes: string;
}

export interface ChecklistStatePayload {
  schemaVersion: 1;
  projectName: 'Skill-Aegis';
  lastSavedAt: string;
  tasks: ChecklistTask[];
}
