import type { IntegrationBoundary } from '../types/domain';
import firebaseConfig from '../../firebase-applet-config.json';

export const isFirebaseConfigured = Boolean(
  firebaseConfig.projectId && firebaseConfig.firestoreDatabaseId && firebaseConfig.apiKey,
);

/**
 * Integration boundary registry — Firebase-only backend architecture.
 * Unprovisioned external services remain honestly marked as blocked / pending.
 */
export const INTEGRATION_BOUNDARIES: IntegrationBoundary[] = [
  {
    id: 'firebase-core',
    name: 'Firebase Authentication & Cloud Firestore (Enterprise Free Tier)',
    purpose: 'Google Sign-In authentication, privacy-protected candidate identity storage, blind evaluation profiles, assessment blueprints, and immutable audit logs.',
    ownerLayer: 'backend',
    phase: 'Phase 2',
    status: isFirebaseConfigured ? 'configured' : 'blocked',
    envKeysRequired: ['firebase-applet-config.json'],
    blockerNote: isFirebaseConfigured
      ? `Provisioned on project "${firebaseConfig.projectId}" (database "${firebaseConfig.firestoreDatabaseId}"). Security rules deployed and ESLint-audited.`
      : 'Firebase configuration missing.',
  },
  {
    id: 'firebase-storage-functions',
    name: 'Firebase Storage, App Check & Cloud Functions',
    purpose: 'Artifact uploads, bot/abuse attestation (App Check), and trusted server-side operations including authorized identity reveal and notification triggers.',
    ownerLayer: 'backend',
    phase: 'Phase 2',
    status: 'pending_credentials',
    envKeysRequired: ['VITE_FIREBASE_APP_CHECK_SITE_KEY', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
    blockerNote: 'storage.rules and firebase.json prepared. Enable Blaze plan only if deploying Cloud Functions beyond free-tier allowances.',
  },
  {
    id: 'ai-gateway',
    name: 'Provider-Independent AI Service Layer',
    purpose: 'Server-side JD skill extraction, draft question suggestions, roadmap assistance, and evidence summaries with strict schema validation.',
    ownerLayer: 'ai_gateway',
    phase: 'Phase 2',
    status: 'pending_credentials',
    envKeysRequired: ['GEMINI_API_KEY', 'AI_PROVIDER_DEFAULT'],
    blockerNote: 'Kept decoupled from Firebase client code. Server-side proxy routes scheduled for Prompt 2.',
  },
  {
    id: 'code-sandbox',
    name: 'Isolated Code Execution Sandbox',
    purpose: 'Executes candidate Java, Python, C, C++, JS, and SQL submissions outside Cloud Functions and main server with strict CPU, memory, and network limits.',
    ownerLayer: 'worker',
    phase: 'Phase 2',
    status: 'blocked',
    envKeysRequired: ['CODE_SANDBOX_ENDPOINT', 'CODE_SANDBOX_AUTH_TOKEN'],
    blockerNote: 'Requires a dedicated isolated container/microVM worker. Untrusted code must never execute inside Cloud Functions or browsers.',
  },
  {
    id: 'bhashini-multilingual',
    name: 'Bhashini / Indic Language & Voice Layer',
    purpose: 'Hindi and Marathi localization, STT/TTS voice-assisted accessibility, and linguistic quality review.',
    ownerLayer: 'external_api',
    phase: 'Phase 3',
    status: 'pending_credentials',
    envKeysRequired: ['BHASHINI_API_ENDPOINT', 'BHASHINI_API_KEY'],
    blockerNote: 'UI string scaffolding exists for en/hi/mr. Live speech and translation APIs require Bhashini credentials.',
  },
  {
    id: 'job-discovery-feeds',
    name: 'Official Job Discovery Feeds',
    purpose: 'Ingests permitted opportunities exclusively from official APIs, employer feeds, and partner integrations with provenance tracking.',
    ownerLayer: 'external_api',
    phase: 'Phase 3',
    status: 'pending_credentials',
    envKeysRequired: ['JOB_FEED_API_KEY'],
    blockerNote: 'No scraping bypassing terms or CAPTCHAs. Official feed credentials required.',
  },
  {
    id: 'rings-rp4',
    name: 'Rings Proof-of-Work (RP-4) Connector',
    purpose: 'Optional supplementary evidence connector alongside Verified Work Evidence.',
    ownerLayer: 'external_api',
    phase: 'Phase 3',
    status: 'optional_not_configured',
    envKeysRequired: ['RINGS_RP4_API_ENDPOINT', 'RINGS_RP4_API_KEY'],
    blockerNote: 'Optional bonus integration. Contract ready for Phase 3.',
  },
];
