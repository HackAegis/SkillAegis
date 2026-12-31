/**
 * Phase 0 Test Spec — Skill-Aegis "Dirty Dozen" Firestore Rules Verification Matrix
 * Documents expected PERMISSION_DENIED outcomes for adversarial payloads.
 * Run against Firebase Local Emulator Suite when @firebase/rules-unit-testing is installed.
 */

export interface SecurityRuleTestCase {
  id: string;
  title: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  rationale: string;
}

export const DIRTY_DOZEN_CASES: SecurityRuleTestCase[] = [
  { id: 'DD-01', title: 'Self-assigned admin role on signup', collectionPath: '/users/u1', operation: 'create', expected: 'PERMISSION_DENIED', rationale: 'role must equal candidate on self-create' },
  { id: 'DD-02', title: 'Shadow field injection (isVerified: true)', collectionPath: '/blindProfiles/SA-AB12', operation: 'create', expected: 'PERMISSION_DENIED', rationale: 'hasOnly() rejects undeclared keys' },
  { id: 'DD-03', title: 'Identity spoofing via mismatched ownerId', collectionPath: '/assessmentBlueprints/bp1', operation: 'create', expected: 'PERMISSION_DENIED', rationale: 'ownerId must equal request.auth.uid' },
  { id: 'DD-04', title: 'Employer reading Identity Vault PII', collectionPath: '/users/cand1/private/identity', operation: 'get', expected: 'PERMISSION_DENIED', rationale: 'PII Vault restricted strictly to owner or admin' },
  { id: 'DD-05', title: 'Unscoped blanket list query on blindProfiles', collectionPath: '/blindProfiles', operation: 'list', expected: 'PERMISSION_DENIED', rationale: 'list checks resource.data.ownerId or verified staff' },
  { id: 'DD-06', title: 'Unverified bootstrapped admin email spoof', collectionPath: '/admins/spoof1', operation: 'get', expected: 'PERMISSION_DENIED', rationale: 'email_verified == true required' },
  { id: 'DD-07', title: 'Client-forged createdAt timestamp', collectionPath: '/blindProfiles/SA-CD34', operation: 'create', expected: 'PERMISSION_DENIED', rationale: 'createdAt == request.time required' },
  { id: 'DD-08', title: 'Difficulty percentages summing to 150%', collectionPath: '/assessmentBlueprints/bp2', operation: 'create', expected: 'PERMISSION_DENIED', rationale: 'easyPct + mediumPct + hardPct + expertPct == 100' },
  { id: 'DD-09', title: 'Mutating archived blueprint', collectionPath: '/assessmentBlueprints/bpArch', operation: 'update', expected: 'PERMISSION_DENIED', rationale: 'Terminal archived state locked for non-admins' },
  { id: 'DD-10', title: 'Oversized / invalid document ID injection', collectionPath: '/blindProfiles/invalid id $!', operation: 'create', expected: 'PERMISSION_DENIED', rationale: 'isValidId enforces regex and <=128 chars' },
  { id: 'DD-11', title: 'Value poisoning (wrong type / oversized string)', collectionPath: '/assessmentBlueprints/bp1', operation: 'update', expected: 'PERMISSION_DENIED', rationale: 'isValidAssessmentBlueprint wraps every update' },
  { id: 'DD-12', title: 'Deleting immutable auditLog entry', collectionPath: '/auditLogs/log1', operation: 'delete', expected: 'PERMISSION_DENIED', rationale: 'allow update, delete: if false on auditLogs' },
];
