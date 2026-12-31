import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './client';
import type { SupportedLanguage } from '../types/domain';

// Verbatim patterns & limits synchronized with firebase-blueprint.json
const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const ANON_REF_PATTERN = /^SA-[A-Z0-9]{4,12}$/;

function assertId(id: string, label: string): void {
  if (!id || id.length > 128 || !ID_PATTERN.test(id)) {
    throw new Error(`Invalid ${label} format.`);
  }
}

export interface BlindProfileRecord {
  ownerId: string;
  anonymousRef: string;
  targetRoleId: string;
  targetLevelId: string;
  preferredLanguage: SupportedLanguage;
  lowBandwidthMode: boolean;
  voiceAssistanceEnabled: boolean;
}

export interface IdentityVaultInput {
  fullName: string;
  email: string;
  collegeName?: string;
  city?: string;
  state?: string;
  graduationYear?: number;
  cgpa?: number;
}

export interface AssessmentBlueprintRecord {
  id: string;
  ownerId: string;
  title: string;
  journeyType: 'beginner_learning' | 'direct_certification' | 'company_assessment';
  roleId: string;
  levelId: string;
  durationMinutes: number;
  totalMarks: number;
  passingThresholdPercent: number;
  easyPct: number;
  mediumPct: number;
  hardPct: number;
  expertPct: number;
  randomizeOrder: boolean;
  useApprovedPoolOnly: boolean;
  status: 'draft' | 'in_review' | 'approved' | 'archived';
  version: number;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}

export async function getBlindProfile(anonymousRef: string): Promise<BlindProfileRecord | null> {
  if (!ANON_REF_PATTERN.test(anonymousRef)) throw new Error('Invalid anonymous reference.');
  const path = `blindProfiles/${anonymousRef}`;
  try {
    const snap = await getDoc(doc(db, 'blindProfiles', anonymousRef));
    if (!snap.exists()) return null;
    return snap.data() as BlindProfileRecord;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveBlindProfile(profile: BlindProfileRecord): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to save blind profile.');
  if (!ANON_REF_PATTERN.test(profile.anonymousRef)) throw new Error('Invalid anonymous reference.');
  assertId(profile.targetRoleId, 'targetRoleId');
  assertId(profile.targetLevelId, 'targetLevelId');

  const path = `blindProfiles/${profile.anonymousRef}`;
  const ref = doc(db, 'blindProfiles', profile.anonymousRef);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        anonymousRef: profile.anonymousRef,
        targetRoleId: profile.targetRoleId.slice(0, 64),
        targetLevelId: profile.targetLevelId.slice(0, 64),
        preferredLanguage: profile.preferredLanguage,
        lowBandwidthMode: Boolean(profile.lowBandwidthMode),
        voiceAssistanceEnabled: Boolean(profile.voiceAssistanceEnabled),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        targetRoleId: profile.targetRoleId.slice(0, 64),
        targetLevelId: profile.targetLevelId.slice(0, 64),
        preferredLanguage: profile.preferredLanguage,
        lowBandwidthMode: Boolean(profile.lowBandwidthMode),
        voiceAssistanceEnabled: Boolean(profile.voiceAssistanceEnabled),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function getIdentityVault(uid: string): Promise<IdentityVaultInput | null> {
  assertId(uid, 'userId');
  const path = `users/${uid}/private/identity`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'identity'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      fullName: String(d.fullName ?? ''),
      email: String(d.email ?? ''),
      collegeName: d.collegeName ? String(d.collegeName) : undefined,
      city: d.city ? String(d.city) : undefined,
      state: d.state ? String(d.state) : undefined,
      graduationYear: typeof d.graduationYear === 'number' ? d.graduationYear : undefined,
      cgpa: typeof d.cgpa === 'number' ? d.cgpa : undefined,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveIdentityVault(input: IdentityVaultInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to save Identity Vault.');
  const path = `users/${uid}/private/identity`;
  const ref = doc(db, 'users', uid, 'private', 'identity');

  const payload: Record<string, unknown> = {
    fullName: input.fullName.trim().slice(0, 120),
    email: input.email.trim().slice(0, 254),
    updatedAt: serverTimestamp(),
  };
  if (input.collegeName !== undefined && input.collegeName.trim()) {
    payload.collegeName = input.collegeName.trim().slice(0, 160);
  }
  if (input.city !== undefined && input.city.trim()) {
    payload.city = input.city.trim().slice(0, 80);
  }
  if (input.state !== undefined && input.state.trim()) {
    payload.state = input.state.trim().slice(0, 80);
  }
  if (typeof input.graduationYear === 'number' && !Number.isNaN(input.graduationYear)) {
    payload.graduationYear = Math.min(2040, Math.max(1980, Math.round(input.graduationYear)));
  }
  if (typeof input.cgpa === 'number' && !Number.isNaN(input.cgpa)) {
    payload.cgpa = Math.min(10, Math.max(0, Number(input.cgpa.toFixed(2))));
  }

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...payload,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function listMyBlueprints(uid: string): Promise<AssessmentBlueprintRecord[]> {
  assertId(uid, 'ownerId');
  const path = 'assessmentBlueprints';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(25),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AssessmentBlueprintRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createAssessmentBlueprint(
  input: Omit<AssessmentBlueprintRecord, 'id' | 'ownerId' | 'status' | 'version'>,
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to save assessment blueprint.');
  const title = input.title.trim().slice(0, 120);
  if (title.length < 3) throw new Error('Title must be at least 3 characters.');
  if (input.easyPct + input.mediumPct + input.hardPct + input.expertPct !== 100) {
    throw new Error('Difficulty distribution must sum to 100%.');
  }
  assertId(input.roleId, 'roleId');
  assertId(input.levelId, 'levelId');

  const id = `bp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `assessmentBlueprints/${id}`;
  try {
    await setDoc(doc(db, 'assessmentBlueprints', id), {
      ownerId: uid,
      title,
      journeyType: input.journeyType,
      roleId: input.roleId.slice(0, 64),
      levelId: input.levelId.slice(0, 64),
      durationMinutes: Number(input.durationMinutes),
      totalMarks: Number(input.totalMarks),
      passingThresholdPercent: Number(input.passingThresholdPercent),
      easyPct: Number(input.easyPct),
      mediumPct: Number(input.mediumPct),
      hardPct: Number(input.hardPct),
      expertPct: Number(input.expertPct),
      randomizeOrder: Boolean(input.randomizeOrder),
      useApprovedPoolOnly: Boolean(input.useApprovedPoolOnly),
      status: 'draft',
      version: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await appendAuditLog('BLUEPRINT_CREATED', 'assessmentBlueprints', id, `Created draft blueprint: ${title}`);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteDraftBlueprint(id: string): Promise<void> {
  assertId(id, 'blueprintId');
  const path = `assessmentBlueprints/${id}`;
  try {
    await deleteDoc(doc(db, 'assessmentBlueprints', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function appendAuditLog(
  action: string,
  entityType: string,
  entityId: string,
  summary: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `auditLogs/${id}`;
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      actorId: uid,
      action: action.slice(0, 80),
      entityType: entityType.slice(0, 64),
      entityId: entityId.slice(0, 128),
      summary: summary.slice(0, 300),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function listAuditLogsForAdmin(): Promise<AuditLogRecord[]> {
  const path = 'auditLogs';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AuditLogRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
