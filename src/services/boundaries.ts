import type {
  AssessmentBlueprint,
  CodeLanguage,
  EvidenceSummary,
  JobVerificationBadge,
  SupportedLanguage,
} from '../types/domain';
import { isFirebaseConfigured } from '../config/environment';
import { FIREBASE_CONFIG_META, testConnection } from '../firebase/client';

/**
 * Service Integration Boundaries — Firebase-Only Architecture
 * Unconfigured external dependencies return honest blocked/pending results.
 * Zero fake API responses, mock auth successes, or simulated code executions.
 */

export interface ServiceResult<T> {
  ok: boolean;
  status: 'ready' | 'blocked_credentials' | 'not_implemented';
  data?: T;
  message: string;
}

export interface FirebaseBoundaryService {
  isConfigured: boolean;
  projectId: string;
  checkConnectivity: () => Promise<ServiceResult<{ state: string; databaseId: string }>>;
}

export const firebaseBoundary: FirebaseBoundaryService = {
  isConfigured: isFirebaseConfigured,
  projectId: FIREBASE_CONFIG_META.projectId,
  async checkConnectivity() {
    if (!isFirebaseConfigured) {
      return {
        ok: false,
        status: 'blocked_credentials',
        message: 'Firebase configuration is missing from firebase-applet-config.json.',
      };
    }
    const state = await testConnection();
    return {
      ok: state !== 'offline',
      status: state === 'offline' ? 'blocked_credentials' : 'ready',
      data: { state, databaseId: FIREBASE_CONFIG_META.databaseId },
      message:
        state === 'offline'
          ? 'Client appears offline. Verify network and Firebase configuration.'
          : 'Connected to Cloud Firestore Enterprise with hardened security rules.',
    };
  },
};

export interface AiGatewayService {
  extractSkillsFromJD: (jobDescription: string) => Promise<ServiceResult<string[]>>;
  suggestQuestionDrafts: (roleId: string, levelId: string, skill: string) => Promise<ServiceResult<unknown[]>>;
  summarizeEvidence: (evidence: EvidenceSummary, language: SupportedLanguage) => Promise<ServiceResult<string>>;
}

export const aiGatewayBoundary: AiGatewayService = {
  async extractSkillsFromJD() {
    return {
      ok: false,
      status: 'not_implemented',
      message: 'Provider-independent AI proxy routes (Cloud Functions / server API) are scheduled for Prompt 2.',
    };
  },
  async suggestQuestionDrafts() {
    return {
      ok: false,
      status: 'not_implemented',
      message: 'AI-assisted question drafting requires employer approval workflow and server proxy (Prompt 2).',
    };
  },
  async summarizeEvidence() {
    return {
      ok: false,
      status: 'not_implemented',
      message: 'Evidence summarization requires real submission records from Prompt 2 assessment sessions.',
    };
  },
};

export interface CodeExecutionRequest {
  language: CodeLanguage;
  sourceCode: string;
  stdin: string;
  timeLimitMs: number;
  memoryLimitMb: number;
}

export interface CodeExecutionService {
  runInSandbox: (req: CodeExecutionRequest) => Promise<ServiceResult<{ stdout: string; stderr: string; exitCode: number }>>;
}

export const codeExecutionBoundary: CodeExecutionService = {
  async runInSandbox() {
    return {
      ok: false,
      status: 'blocked_credentials',
      message: 'Isolated code execution worker is not provisioned. Untrusted code is never executed inside Cloud Functions or the main API server.',
    };
  },
};

export interface JobDiscoveryRecord {
  id: string;
  title: string;
  sourceName: string;
  sourceUrl: string;
  verificationState: JobVerificationBadge;
  lastCheckedAt: string;
}

export interface JobDiscoveryService {
  searchOfficialSources: (query: string) => Promise<ServiceResult<JobDiscoveryRecord[]>>;
}

export const jobDiscoveryBoundary: JobDiscoveryService = {
  async searchOfficialSources() {
    return {
      ok: false,
      status: 'blocked_credentials',
      message: 'Official job API/feed credentials are not configured. No unverified scraping is performed.',
    };
  },
};

export function validateBlueprintIntegrity(blueprint: AssessmentBlueprint): string[] {
  const errors: string[] = [];
  if (blueprint.durationMinutes <= 0) errors.push('Duration must be greater than 0 minutes.');
  if (blueprint.totalMarks <= 0) errors.push('Total marks must be greater than 0.');
  if (blueprint.passingThresholdPercent < 0 || blueprint.passingThresholdPercent > 100) {
    errors.push('Passing threshold must be between 0% and 100%.');
  }
  const distSum =
    blueprint.difficultyDistribution.easy +
    blueprint.difficultyDistribution.medium +
    blueprint.difficultyDistribution.hard +
    blueprint.difficultyDistribution.expert;
  if (distSum !== 100) {
    errors.push(`Difficulty distribution must sum to 100% (currently ${distSum}%).`);
  }
  return errors;
}
