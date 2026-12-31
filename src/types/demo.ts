import type {
  AuthenticityStatus,
  CodeLanguage,
  DifficultyLevel,
  SupportedLanguage,
  UserRole,
} from './domain';

export type DemoQuestionType =
  | 'mcq'
  | 'multi_select'
  | 'true_false'
  | 'short_answer'
  | 'coding'
  | 'sql'
  | 'debugging'
  | 'scenario';

export type ApprovalState = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'archived';

export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'under_review'
  | 'hold'
  | 'shortlisted'
  | 'interview'
  | 'rejected';

export interface DemoUser {
  id: string;
  email: string;
  passwordHash: string; // Deterministic demo hash — NOT production auth security
  fullName: string;
  role: UserRole;
  anonymousRef: string;
  isDemoAccount: boolean;
  authProvider?: 'firebase_google' | 'local_demo';
  photoURL?: string;
  companyId?: string;
  createdAt: string;
}

export interface DemoSession {
  userId: string;
  role: UserRole;
  loggedInAt: string;
}

export type EvidenceReviewStatus =
  | 'candidate_provided'
  | 'pending_review'
  | 'reviewed'
  | 'needs_more_evidence';

export interface ProjectEvidence {
  id: string;
  title: string;
  summary: string;
  skillsUsed: string[];
  technologies?: string[];
  projectRole?: string;
  contribution?: string;
  link?: string;
  liveUrl?: string;
  evidenceStatus?: EvidenceReviewStatus;
  reviewerFeedback?: string;
  addedAt: string;
}

export interface ExperienceItem {
  id: string;
  roleTitle: string;
  organization: string;
  duration: string;
  highlights: string;
}

export interface CandidateProfile {
  userId: string;
  anonymousRef: string;
  fullName: string;
  collegeName: string;
  degree?: string;
  collegeTier: 'tier-1' | 'tier-2' | 'unranked';
  graduationYear: number;
  cgpa: number;
  city: string;
  state: string;
  careerGoal: string;
  targetRoleId: string;
  targetLevelId: string;
  experienceYears: number;
  skills: string[];
  projects: ProjectEvidence[];
  experience: ExperienceItem[];
  savedJobIds: string[];
  preferredLanguage: SupportedLanguage;
  lowBandwidthMode: boolean;
  voiceAssistance: boolean;
  resumeHeadline: string;
  updatedAt: string;
}

export type CompanyVerificationStatus =
  | 'not_submitted'
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'more_info_required'
  | 'suspended';

export interface DemoCompany {
  id: string;
  name: string;
  industry: string;
  description?: string;
  location: string;
  website: string;
  hiringPreferences?: string;
  verificationStatus: CompanyVerificationStatus;
  verificationNote?: string;
  blindHiringEnabled: boolean;
  defaultPassingScore: number;
  ownerUserId: string;
  createdAt: string;
}

export interface CodeTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  description: string;
  isSample: boolean;
}

export interface DemoQuestion {
  id: string;
  roleId: string;
  levelId?: string;
  skill: string;
  subtopic: string;
  difficulty: DifficultyLevel;
  type: DemoQuestionType;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number; // MCQ / true_false
  correctOptionIndices?: number[]; // multi_select
  keywords?: string[]; // short_answer / debugging / sql / scenario
  rubricSummary?: string;
  starterCode?: Partial<Record<CodeLanguage, string>>;
  sampleInput?: string;
  sampleOutput?: string;
  testCases?: CodeTestCase[];
  marks: number;
  expectedMinutes: number;
  explanation?: string;
  tags?: string[];
  version?: number;
  source: 'curated' | 'generated' | 'employer_uploaded';
  approvalStatus: ApprovalState;
  createdBy: string;
  createdAt: string;
}

export interface FairScoreCriterion {
  id: string;
  label: string;
  weightPercent: number;
  description: string;
}

export interface FairScoreRubric {
  id: string;
  name: string;
  criteria: FairScoreCriterion[];
}

export interface DemoAssessment {
  id: string;
  title: string;
  roleId: string;
  levelId: string;
  companyId?: string; // undefined = Skill-Aegis general certification / practice
  kind: 'certification' | 'practice' | 'company';
  mode?: 'standard' | 'adaptive';
  difficulty: DifficultyLevel;
  durationMinutes: number;
  passingScorePercent: number;
  randomizeOrder?: boolean;
  questionIds: string[];
  rubricId: string;
  version?: number;
  status: ApprovalState;
  createdBy: string;
  createdAt: string;
}

export interface QuestionResponse {
  questionId: string;
  selectedIndex?: number;
  selectedIndices?: number[];
  textAnswer?: string;
  codeAnswer?: string;
  codeLanguage?: CodeLanguage;
  markedForReview?: boolean;
  savedAt: string;
}

export interface InProgressAttempt {
  attemptId: string;
  userId: string;
  assessmentId: string;
  mode?: 'standard' | 'adaptive';
  orderedQuestionIds?: string[];
  adaptiveDifficultyTrace?: DifficultyLevel[];
  startedAt: string;
  expiresAt: string;
  currentIndex: number;
  responses: Record<string, QuestionResponse>;
  lastSavedAt: string;
}

export interface QuestionEvaluationResult {
  questionId: string;
  skill: string;
  type: DemoQuestionType;
  maxMarks: number;
  awardedMarks: number;
  isCorrect: boolean;
  evaluationType: 'deterministic' | 'rubric_provisional';
  rationale: string;
  matchedKeywords?: string[];
  missingKeywords?: string[];
}

export interface SkillScoreItem {
  skill: string;
  scorePercent: number;
  earnedMarks: number;
  maxMarks: number;
  questionCount: number;
}

export interface WorkDNAEvent {
  id: string;
  userId: string;
  anonymousRef: string;
  submissionId?: string;
  type:
    | 'assessment_started'
    | 'answer_saved'
    | 'submission_created'
    | 'submission_updated'
    | 'assessment_submitted'
    | 'retest_completed'
    | 'project_evidence_added'
    | 'skill_defense_submitted';
  detail: string;
  timestamp: string;
}

export interface FairScoreResult {
  rubricId: string;
  criterionScores: Array<{
    criterionId: string;
    label: string;
    weightPercent: number;
    scorePercent: number;
    weightedContribution: number;
  }>;
  totalPercent: number;
  originalAutomatedPercent: number;
  adjustedByReviewer: boolean;
  adjustmentReason?: string;
  adjustedByUserId?: string;
  adjustedAt?: string;
  recommendations: string[];
}

export interface AssessmentSubmission {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  userId: string;
  anonymousRef: string;
  roleId: string;
  levelId: string;
  attemptNumber: number;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  responses: Record<string, QuestionResponse>;
  evaluations: QuestionEvaluationResult[];
  skillBreakdown: SkillScoreItem[];
  scorePercent: number; // Automated/current technical score
  originalScorePercent: number; // Always preserved
  passed: boolean;
  passingScorePercent: number;
  authenticityStatus: AuthenticityStatus;
  authenticityNotes: string[];
  fairScore: FairScoreResult;
  reviewerStatus: 'not_required' | 'pending' | 'reviewed' | 'appealed';
  reviewerNotes?: string;
  appealReason?: string;
  assessmentSnapshot?: {
    version: number;
    mode: 'standard' | 'adaptive';
    rubricName: string;
    difficultyTrace?: DifficultyLevel[];
    comparabilityNote: string;
  };
}

export interface SkillGapItem {
  skill: string;
  currentPercent: number;
  requiredPercent: number;
  gapPercent: number;
  priority: 'critical' | 'moderate' | 'on_track';
  source: 'assessment' | 'profile_estimate' | 'project_evidence';
  evidenceCoveragePercent?: number;
  prerequisiteSkills?: string[];
  priorityReason?: string;
  recommendedAction: string;
}

export interface SkillGapReport {
  userId: string;
  roleId: string;
  levelId: string;
  generatedAt: string;
  overallReadinessPercent: number;
  currentLevelLabel: string;
  targetLevelLabel: string;
  items: SkillGapItem[];
  prioritySkills: string[];
}

export interface DemoResource {
  id: string;
  title: string;
  provider: string;
  skill: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  type: 'guide' | 'practice' | 'video' | 'reference';
  estimatedMinutes: number;
  language: SupportedLanguage;
  url: string;
  isDemoCatalogItem: boolean;
}

export interface RoadmapTopic {
  id: string;
  order: number;
  skill: string;
  title: string;
  practiceTask: string;
  completionCondition: string;
  priority: 'critical' | 'moderate' | 'reinforcement';
  gapPercent: number;
  resourceIds: string[];
  estimatedMinutes: number;
  completed: boolean;
}

export interface LearningRoadmap {
  id: string;
  userId: string;
  roleId: string;
  levelId: string;
  generatedAt: string;
  sourceSubmissionId?: string;
  topics: RoadmapTopic[];
  progressPercent: number;
}

export interface DemoJob {
  id: string;
  companyId: string;
  title: string;
  roleId: string;
  levelId: string;
  location: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  compensationLabel: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  minExperienceYears: number;
  minScorePercent: number;
  eligibilitySummary: string;
  description: string;
  deadline?: string;
  sourceUrl?: string;
  status: 'draft' | 'published' | 'archived';
  isSampleListing: boolean;
  createdAt: string;
}

export interface JobMatchResult {
  job: DemoJob;
  companyName: string;
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  eligible: boolean;
  eligibilityReasons: string[];
  recommendationReasons: string[];
}

export interface ApplicationStatusEntry {
  status: ApplicationStatus;
  note?: string;
  actorRole: UserRole;
  timestamp: string;
}

export interface DemoApplication {
  id: string;
  jobId: string;
  companyId: string;
  userId: string;
  anonymousRef: string;
  status: ApplicationStatus;
  statusHistory?: ApplicationStatusEntry[];
  matchPercent: number;
  latestScorePercent: number | null;
  identityRevealed: boolean;
  identityRevealedAt?: string;
  identityRevealedBy?: string;
  employerNote?: string;
  appliedAt: string;
  updatedAt: string;
}

export interface SkillDefenseQuestion {
  id: string;
  roleId: string;
  skill: string;
  category?: 'approach' | 'method' | 'complexity' | 'edge_case' | 'improvement' | 'alternatives';
  prompt: string;
  keywords: string[];
  rubricHint: string;
}

export interface SkillDefenseAttempt {
  id: string;
  userId: string;
  anonymousRef: string;
  submissionId: string;
  answers: Array<{
    questionId: string;
    category?: string;
    prompt: string;
    response: string;
    provisionalScore: number;
    criterionBreakdown?: {
      conceptualUnderstanding: number;
      logicalConsistency: number;
      technicalCorrectness: number;
      tradeoffs: number;
    };
    matchedKeywords: string[];
    feedback: string;
  }>;
  averageScore: number;
  submittedAt: string;
}

export interface DemoCertificate {
  id: string;
  credentialId: string;
  userId: string;
  anonymousRef: string;
  candidateDisplayName: string;
  roleId: string;
  roleTitle: string;
  levelLabel: string;
  assessmentId: string;
  assessmentTitle: string;
  submissionId: string;
  scorePercent: number;
  issuedAt: string;
  expiresAt?: string;
  status: 'demo_issued' | 'revoked';
  revocationReason?: string;
  verificationHash: string;
}

export interface ReviewCase {
  id: string;
  submissionId: string;
  anonymousRef: string;
  roleId: string;
  assignedReviewerId: string;
  reason: 'authenticity_flag' | 'appeal' | 'calibration';
  status: 'open' | 'in_review' | 'resolved' | 'escalated';
  decision?: 'upheld' | 'score_adjusted' | 'retest_requested';
  decisionNote?: string;
  updatedAt: string;
}

export interface CodeRunRecord {
  id: string;
  userId: string;
  questionId: string;
  language: CodeLanguage;
  code: string;
  customInput: string;
  executionMode: 'isolated_js_worker' | 'simulated_demo';
  passedCount: number;
  totalCount: number;
  outputSummary: string;
  createdAt: string;
}

export interface DemoAuditEvent {
  id: string;
  actorUserId: string;
  actorRole: UserRole;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  detail: string;
  timestamp: string;
}

export interface DemoNotification {
  id: string;
  targetRole?: UserRole;
  targetUserId?: string;
  title: string;
  message: string;
  tone: 'info' | 'success' | 'warning';
  read: boolean;
  timestamp: string;
}

export interface DemoDatabaseState {
  schemaVersion: 1;
  seededAt: string;
  updatedAt: string;
  users: DemoUser[];
  profiles: CandidateProfile[];
  companies: DemoCompany[];
  questions: DemoQuestion[];
  rubrics: FairScoreRubric[];
  assessments: DemoAssessment[];
  inProgressAttempts: InProgressAttempt[];
  submissions: AssessmentSubmission[];
  workDNAEvents: WorkDNAEvent[];
  roadmaps: LearningRoadmap[];
  resources: DemoResource[];
  jobs: DemoJob[];
  applications: DemoApplication[];
  skillDefenseBank: SkillDefenseQuestion[];
  skillDefenseAttempts: SkillDefenseAttempt[];
  certificates: DemoCertificate[];
  reviewCases: ReviewCase[];
  codeRuns: CodeRunRecord[];
  auditEvents: DemoAuditEvent[];
  notifications?: DemoNotification[];
}
