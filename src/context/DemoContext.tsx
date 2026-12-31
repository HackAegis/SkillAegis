import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ROLE_CATALOGUE_REFERENCE } from '../config/catalog';
import { createInitialSeedState } from '../data/demoSeed';
import {
  analyzeSkillGaps,
  calculateFairScore,
  evaluateAssessmentSubmission,
  evaluateSkillDefenseAttempt,
  generateLearningRoadmap,
  generateQuestionsFromParams,
} from '../services/intelligenceEngine';
import {
  clearDemoDatabase,
  demoHashString,
  loadDemoDatabase,
  loadDemoSession,
  makeId,
  saveDemoDatabase,
  saveDemoSession,
  validateImportedBackup,
} from '../services/localStore';
import {
  signInWithFirebaseGoogle,
  signOutFromFirebase,
  subscribeFirebaseAuth,
} from '../firebase/authOnly';
import type { CodeLanguage, DifficultyLevel, UserRole } from '../types/domain';
import type {
  ApplicationStatus,
  ApplicationStatusEntry,
  ApprovalState,
  AssessmentSubmission,
  CandidateProfile,
  CodeRunRecord,
  DemoAssessment,
  DemoAuditEvent,
  DemoCertificate,
  DemoCompany,
  DemoDatabaseState,
  DemoJob,
  DemoNotification,
  DemoQuestion,
  DemoQuestionType,
  DemoSession,
  DemoUser,
  EvidenceReviewStatus,
  InProgressAttempt,
  LearningRoadmap,
  QuestionResponse,
  ReviewCase,
  WorkDNAEvent,
} from '../types/demo';

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: DemoUser;
}

interface DemoContextValue {
  ready: boolean;
  storageEngine: 'indexeddb' | 'localstorage_fallback';
  db: DemoDatabaseState;
  session: DemoSession | null;
  currentUser: DemoUser | null;
  currentProfile: CandidateProfile | null;

  // Auth
  googleSigningIn: boolean;
  login: (email: string, password: string) => AuthResult;
  register: (payload: { fullName: string; email: string; password: string; role: UserRole }) => AuthResult;
  loginAsDemoRole: (role: UserRole) => AuthResult;
  signInWithGoogle: (preferredRole?: UserRole) => Promise<AuthResult>;
  logout: () => void;

  // Candidate profile & journey
  updateProfile: (patch: Partial<CandidateProfile>) => void;
  addProjectEvidence: (project: {
    title: string;
    summary: string;
    skillsUsed: string[];
    technologies?: string[];
    projectRole?: string;
    contribution?: string;
    link?: string;
    liveUrl?: string;
  }) => void;
  removeProjectEvidence: (projectId: string) => void;
  reviewProjectEvidence: (userId: string, projectId: string, status: EvidenceReviewStatus, feedback: string) => void;
  addExperienceItem: (exp: { roleTitle: string; organization: string; duration: string; highlights: string }) => void;
  toggleSavedJob: (jobId: string) => void;

  // Assessments & Attempts
  startAssessment: (assessmentId: string) => InProgressAttempt | null;
  saveAttemptResponse: (attemptId: string, response: QuestionResponse, currentIndex: number) => void;
  recordAdaptiveStep: (attemptId: string, orderedQuestionIds: string[], adaptiveDifficultyTrace: DifficultyLevel[]) => void;
  submitAttempt: (attemptId: string) => AssessmentSubmission | null;
  abandonAttempt: (attemptId: string) => void;
  createQuickCustomAssessment: (params: {
    roleId: string;
    levelId: string;
    difficulty: DifficultyLevel;
    questionCount: number;
    durationMinutes: number;
  }) => DemoAssessment;
  logCodeRun: (record: Omit<CodeRunRecord, 'id' | 'createdAt'>) => void;

  // Intelligence Actions
  generateAndSaveRoadmap: (sourceSubmissionId?: string) => LearningRoadmap | null;
  toggleRoadmapTopic: (roadmapId: string, topicId: string) => void;
  generateQuestionsToBank: (params: {
    roleId: string;
    skill: string;
    subtopic?: string;
    difficulty: DifficultyLevel;
    type: DemoQuestionType;
    count: number;
    seed: number;
  }) => DemoQuestion[];

  // Skill Defense & Appeals
  submitSkillDefense: (submissionId: string, responses: Record<string, string>) => void;
  submitAppeal: (submissionId: string, reason: string) => void;

  // Certificates
  issueCertificateIfEligible: (submissionId: string) => { ok: boolean; certificate?: DemoCertificate; reason?: string };

  // Jobs & Applications
  applyToJob: (jobId: string, matchPercent: number, latestScorePercent: number | null) => { ok: boolean; alreadyApplied?: boolean };
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus, note?: string) => void;
  revealCandidateIdentity: (applicationId: string, reason: string) => void;

  // Employer CRUD
  saveJob: (job: Omit<DemoJob, 'id' | 'createdAt'> & { id?: string }) => DemoJob;
  deleteJob: (jobId: string) => void;
  saveQuestion: (q: Omit<DemoQuestion, 'id' | 'createdAt' | 'createdBy'> & { id?: string }) => DemoQuestion;
  setQuestionApproval: (questionId: string, status: ApprovalState) => void;
  saveAssessment: (a: Omit<DemoAssessment, 'id' | 'createdAt' | 'createdBy'> & { id?: string }) => DemoAssessment;
  updateCompany: (companyId: string, patch: Partial<DemoCompany>) => void;

  // Reviewer
  resolveReviewCase: (payload: {
    caseId: string;
    decision: NonNullable<ReviewCase['decision']>;
    decisionNote: string;
    adjustedCriterionScores?: Record<string, number>;
    adjustmentReason?: string;
  }) => void;

  // Admin & Backup
  setCompanyVerification: (companyId: string, status: DemoCompany['verificationStatus'], note?: string) => void;
  setAssessmentApproval: (assessmentId: string, status: ApprovalState) => void;
  revokeCertificate: (certId: string, reason: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  resetAllDemoData: () => Promise<void>;
  exportBackupJson: () => string;
  importBackupJson: (rawText: string) => { ok: boolean; error?: string };
}

const DemoContext = createContext<DemoContextValue | null>(null);

function nextAnonymousRef(existingUsers: DemoUser[]): string {
  const nums = existingUsers
    .map((u) => {
      const m = u.anonymousRef.match(/^SA-(\d+)$/);
      return m ? Number(m[1]) : 1000;
    })
    .filter((n) => !Number.isNaN(n));
  const max = nums.length > 0 ? Math.max(...nums) : 4000;
  return `SA-${Math.max(4100, max + 13)}`;
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [storageEngine, setStorageEngine] = useState<'indexeddb' | 'localstorage_fallback'>('indexeddb');
  const [db, setDb] = useState<DemoDatabaseState>(() => createInitialSeedState());
  const [session, setSession] = useState<DemoSession | null>(null);
  const [googleSigningIn, setGoogleSigningIn] = useState(false);
  const submittedGuardRef = useRef<Set<string>>(new Set());
  const persistTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const loaded = await loadDemoDatabase();
      if (!active) return;
      setStorageEngine(loaded.engine);
      if (loaded.state) {
        setDb(loaded.state);
      } else {
        const seed = createInitialSeedState();
        setDb(seed);
        await saveDemoDatabase(seed);
      }
      const savedSession = loadDemoSession();
      if (savedSession) {
        setSession(savedSession);
      }
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistState = useCallback((next: DemoDatabaseState) => {
    if (persistTimerRef.current) window.clearTimeout(persistTimerRef.current);
    persistTimerRef.current = window.setTimeout(() => {
      void saveDemoDatabase(next).then((eng) => setStorageEngine(eng));
    }, 120);
  }, []);

  const commit = useCallback(
    (updater: (prev: DemoDatabaseState) => DemoDatabaseState) => {
      setDb((prev) => {
        const next = { ...updater(prev), updatedAt: new Date().toISOString() };
        persistState(next);
        return next;
      });
    },
    [persistState],
  );

  const currentUser = useMemo(
    () => (session ? db.users.find((u) => u.id === session.userId) ?? null : null),
    [db.users, session],
  );

  const currentProfile = useMemo(
    () => (currentUser ? db.profiles.find((p) => p.userId === currentUser.id) ?? null : null),
    [db.profiles, currentUser],
  );

  const appendAudit = (
    prev: DemoDatabaseState,
    action: string,
    targetType: string,
    targetId: string,
    detail: string,
    actorOverride?: DemoUser,
  ): DemoAuditEvent[] => {
    const actor = actorOverride ?? currentUser;
    const entry: DemoAuditEvent = {
      id: makeId('aud'),
      actorUserId: actor?.id ?? 'system',
      actorRole: actor?.role ?? 'admin',
      actorName: actor?.role === 'candidate' ? actor.anonymousRef : actor?.fullName ?? 'System',
      action,
      targetType,
      targetId,
      detail,
      timestamp: new Date().toISOString(),
    };
    return [entry, ...prev.auditEvents].slice(0, 200);
  };

  const appendNotification = (
    prev: DemoDatabaseState,
    payload: Omit<DemoNotification, 'id' | 'read' | 'timestamp'>,
  ): DemoNotification[] => {
    const entry: DemoNotification = {
      ...payload,
      id: makeId('notif'),
      read: false,
      timestamp: new Date().toISOString(),
    };
    return [entry, ...(prev.notifications ?? [])].slice(0, 80);
  };

  /* ---------------------------------- Auth --------------------------------- */
  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) return { ok: false, error: 'Enter both email and password.' };
      const user = db.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) return { ok: false, error: 'No demo account found with that email.' };
      if (user.passwordHash !== demoHashString(password)) {
        return { ok: false, error: 'Incorrect password. Demo accounts use password "demo1234".' };
      }
      const nextSession: DemoSession = { userId: user.id, role: user.role, loggedInAt: new Date().toISOString() };
      setSession(nextSession);
      saveDemoSession(nextSession);
      commit((prev) => ({
        ...prev,
        auditEvents: appendAudit(prev, 'DEMO_LOGIN', 'user', user.id, `Signed into ${user.role} demo workspace.`, user),
      }));
      return { ok: true, user };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db.users, commit],
  );

  const register = useCallback(
    (payload: { fullName: string; email: string; password: string; role: UserRole }): AuthResult => {
      const name = payload.fullName.trim();
      const email = payload.email.trim().toLowerCase();
      if (name.length < 2) return { ok: false, error: 'Please enter your full name.' };
      if (!email.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
      if (payload.password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists in the local demo store.' };
      }

      const id = makeId('usr');
      const anonRef =
        payload.role === 'candidate'
          ? nextAnonymousRef(db.users)
          : `${payload.role.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;

      const user: DemoUser = {
        id,
        email,
        passwordHash: demoHashString(payload.password),
        fullName: name,
        role: payload.role,
        anonymousRef: anonRef,
        isDemoAccount: false,
        companyId: payload.role === 'employer' ? 'comp-sahyadri' : undefined,
        createdAt: new Date().toISOString(),
      };

      const defaultRole = ROLE_CATALOGUE_REFERENCE[0];
      const profile: CandidateProfile = {
        userId: id,
        anonymousRef: anonRef,
        fullName: name,
        collegeName: 'Not specified',
        collegeTier: 'unranked',
        graduationYear: 2026,
        cgpa: 7.0,
        city: 'Pune',
        state: 'Maharashtra',
        careerGoal: 'Prove practical capability and earn verified skill proof.',
        targetRoleId: defaultRole.id,
        targetLevelId: defaultRole.levels[0].id,
        experienceYears: 0,
        skills: [defaultRole.coreSkills[0]],
        projects: [],
        experience: [],
        savedJobIds: [],
        preferredLanguage: 'en',
        lowBandwidthMode: false,
        voiceAssistance: false,
        resumeHeadline: `${defaultRole.title} learner`,
        updatedAt: new Date().toISOString(),
      };

      commit((prev) => ({
        ...prev,
        users: [...prev.users, user],
        profiles: payload.role === 'candidate' ? [...prev.profiles, profile] : prev.profiles,
        auditEvents: appendAudit(prev, 'DEMO_REGISTER', 'user', id, `Registered local ${payload.role} demo account.`, user),
      }));

      const nextSession: DemoSession = { userId: id, role: user.role, loggedInAt: new Date().toISOString() };
      setSession(nextSession);
      saveDemoSession(nextSession);
      return { ok: true, user };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db.users, commit],
  );

  const loginAsDemoRole = useCallback(
    (role: UserRole): AuthResult => {
      const target = db.users.find((u) => u.isDemoAccount && u.role === role);
      if (!target) return { ok: false, error: 'Demo account missing. Reset demo data to restore.' };
      const nextSession: DemoSession = { userId: target.id, role: target.role, loggedInAt: new Date().toISOString() };
      setSession(nextSession);
      saveDemoSession(nextSession);
      commit((prev) => ({
        ...prev,
        auditEvents: appendAudit(prev, 'DEMO_ACCOUNT_SWITCH', 'user', target.id, `Switched to predefined ${role} demo account.`, target),
      }));
      return { ok: true, user: target };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db.users, commit],
  );

  const deriveStableRef = (uid: string): string => {
    let hash = 2166136261;
    for (let i = 0; i < uid.length; i++) {
      hash ^= uid.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const token = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
    return `SA-${token}`;
  };

  const upsertGoogleUserIntoStore = useCallback(
    (fbUser: { uid: string; email: string | null; displayName: string | null; photoURL: string | null }, preferredRole?: UserRole): DemoUser => {
      const localId = `fb-${fbUser.uid}`;
      const existing = db.users.find((u) => u.id === localId);
      if (existing) {
        const nextSession: DemoSession = { userId: existing.id, role: existing.role, loggedInAt: new Date().toISOString() };
        setSession(nextSession);
        saveDemoSession(nextSession);
        return existing;
      }

      const email = (fbUser.email ?? `${fbUser.uid}@google.local`).toLowerCase();
      const name = (fbUser.displayName?.trim() || email.split('@')[0] || 'Google User').slice(0, 120);
      const resolvedRole: UserRole =
        preferredRole ?? (email === 'kartikyadav8625@gmail.com' ? 'admin' : 'candidate');
      const anonRef = deriveStableRef(fbUser.uid);

      const newUser: DemoUser = {
        id: localId,
        email,
        passwordHash: demoHashString(`google:${fbUser.uid}`),
        fullName: name,
        role: resolvedRole,
        anonymousRef: anonRef,
        isDemoAccount: false,
        authProvider: 'firebase_google',
        photoURL: fbUser.photoURL ?? undefined,
        companyId: resolvedRole === 'employer' ? 'comp-sahyadri' : undefined,
        createdAt: new Date().toISOString(),
      };

      const defaultRole = ROLE_CATALOGUE_REFERENCE[0];
      const newProfile: CandidateProfile = {
        userId: localId,
        anonymousRef: anonRef,
        fullName: name,
        collegeName: 'Not specified',
        collegeTier: 'unranked',
        graduationYear: 2026,
        cgpa: 7.0,
        city: 'Pune',
        state: 'Maharashtra',
        careerGoal: 'Prove practical capability through verified assessments.',
        targetRoleId: defaultRole.id,
        targetLevelId: defaultRole.levels[0].id,
        experienceYears: 0,
        skills: [defaultRole.coreSkills[0]],
        projects: [],
        experience: [],
        savedJobIds: [],
        preferredLanguage: 'en',
        lowBandwidthMode: false,
        voiceAssistance: false,
        resumeHeadline: `${defaultRole.title} candidate`,
        updatedAt: new Date().toISOString(),
      };

      commit((prev) => {
        if (prev.users.some((u) => u.id === localId)) return prev;
        return {
          ...prev,
          users: [...prev.users, newUser],
          profiles: [...prev.profiles, newProfile],
          auditEvents: appendAudit(
            prev,
            'FIREBASE_GOOGLE_LOGIN',
            'user',
            localId,
            `Signed in via Firebase Google Auth as ${resolvedRole}.`,
            newUser,
          ),
        };
      });

      const nextSession: DemoSession = { userId: localId, role: resolvedRole, loggedInAt: new Date().toISOString() };
      setSession(nextSession);
      saveDemoSession(nextSession);
      return newUser;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, db.users],
  );

  // Sync existing Firebase Auth session once IndexedDB is hydrated
  useEffect(() => {
    if (!ready) return;
    const unsubscribe = subscribeFirebaseAuth((fbUser) => {
      if (fbUser && !session) {
        upsertGoogleUserIntoStore({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL,
        });
      }
    });
    return unsubscribe;
  }, [ready, session, upsertGoogleUserIntoStore]);

  const signInWithGoogle = useCallback(
    async (preferredRole?: UserRole): Promise<AuthResult> => {
      setGoogleSigningIn(true);
      try {
        const fbUser = await signInWithFirebaseGoogle();
        const mapped = upsertGoogleUserIntoStore(
          {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName,
            photoURL: fbUser.photoURL,
          },
          preferredRole,
        );
        return { ok: true, user: mapped };
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message.replace(/^Firebase:\s*/i, '')
            : 'Google Sign-In was cancelled or failed.';
        return { ok: false, error: msg };
      } finally {
        setGoogleSigningIn(false);
      }
    },
    [upsertGoogleUserIntoStore],
  );

  const logout = useCallback(() => {
    setSession(null);
    saveDemoSession(null);
    void signOutFromFirebase();
  }, []);

  /* ---------------------------- Candidate Profile -------------------------- */
  const updateProfile = useCallback(
    (patch: Partial<CandidateProfile>) => {
      if (!currentUser) return;
      commit((prev) => {
        const exists = prev.profiles.some((p) => p.userId === currentUser.id);
        const now = new Date().toISOString();
        const profiles = exists
          ? prev.profiles.map((p) => (p.userId === currentUser.id ? { ...p, ...patch, updatedAt: now } : p))
          : [
              ...prev.profiles,
              {
                userId: currentUser.id,
                anonymousRef: currentUser.anonymousRef,
                fullName: currentUser.fullName,
                collegeName: '',
                collegeTier: 'unranked' as const,
                graduationYear: 2026,
                cgpa: 7.0,
                city: '',
                state: '',
                careerGoal: '',
                targetRoleId: 'role-frontend',
                targetLevelId: 'lvl-fe-jr',
                experienceYears: 0,
                skills: [],
                projects: [],
                experience: [],
                savedJobIds: [],
                preferredLanguage: 'en' as const,
                lowBandwidthMode: false,
                voiceAssistance: false,
                resumeHeadline: '',
                ...patch,
                updatedAt: now,
              },
            ];
        return { ...prev, profiles };
      });
    },
    [commit, currentUser],
  );

  const addProjectEvidence = useCallback(
    (project: {
      title: string;
      summary: string;
      skillsUsed: string[];
      technologies?: string[];
      projectRole?: string;
      contribution?: string;
      link?: string;
      liveUrl?: string;
    }) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      const newProj = {
        ...project,
        id: makeId('proj'),
        evidenceStatus: 'pending_review' as EvidenceReviewStatus,
        addedAt: now,
      };
      commit((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.userId === currentUser.id ? { ...p, projects: [newProj, ...p.projects], updatedAt: now } : p,
        ),
        workDNAEvents: [
          {
            id: makeId('wd'),
            userId: currentUser.id,
            anonymousRef: currentUser.anonymousRef,
            type: 'project_evidence_added',
            detail: `Added project evidence (pending review): ${project.title}`,
            timestamp: now,
          },
          ...prev.workDNAEvents,
        ],
        notifications: appendNotification(prev, {
          targetRole: 'reviewer',
          title: 'New project evidence submitted',
          message: `${currentUser.anonymousRef} added "${project.title}" for review.`,
          tone: 'info',
        }),
      }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser],
  );

  const reviewProjectEvidence = useCallback(
    (userId: string, projectId: string, status: EvidenceReviewStatus, feedback: string) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const prof = prev.profiles.find((p) => p.userId === userId);
        const proj = prof?.projects.find((pr) => pr.id === projectId);
        return {
          ...prev,
          profiles: prev.profiles.map((p) =>
            p.userId === userId
              ? {
                  ...p,
                  updatedAt: now,
                  projects: p.projects.map((pr) =>
                    pr.id === projectId
                      ? { ...pr, evidenceStatus: status, reviewerFeedback: feedback.trim() || undefined }
                      : pr,
                  ),
                }
              : p,
          ),
          notifications: appendNotification(prev, {
            targetUserId: userId,
            title: 'Project evidence updated',
            message: `"${proj?.title ?? 'Project'}" marked ${status.replace(/_/g, ' ')}${feedback.trim() ? `: ${feedback.trim()}` : '.'}`,
            tone: status === 'reviewed' ? 'success' : status === 'needs_more_evidence' ? 'warning' : 'info',
          }),
          auditEvents: appendAudit(
            prev,
            'PROJECT_EVIDENCE_REVIEWED',
            'project',
            projectId,
            `Marked "${proj?.title ?? projectId}" as ${status} for ${prof?.anonymousRef ?? userId}.`,
          ),
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  const removeProjectEvidence = useCallback(
    (projectId: string) => {
      if (!currentUser) return;
      commit((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.userId === currentUser.id
            ? { ...p, projects: p.projects.filter((pr) => pr.id !== projectId), updatedAt: new Date().toISOString() }
            : p,
        ),
      }));
    },
    [commit, currentUser],
  );

  const addExperienceItem = useCallback(
    (exp: { roleTitle: string; organization: string; duration: string; highlights: string }) => {
      if (!currentUser) return;
      const item = { ...exp, id: makeId('exp') };
      commit((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.userId === currentUser.id
            ? { ...p, experience: [item, ...p.experience], updatedAt: new Date().toISOString() }
            : p,
        ),
      }));
    },
    [commit, currentUser],
  );

  const toggleSavedJob = useCallback(
    (jobId: string) => {
      if (!currentUser) return;
      commit((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => {
          if (p.userId !== currentUser.id) return p;
          const exists = p.savedJobIds.includes(jobId);
          return {
            ...p,
            savedJobIds: exists ? p.savedJobIds.filter((id) => id !== jobId) : [...p.savedJobIds, jobId],
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [commit, currentUser],
  );

  /* -------------------------- Assessments & Attempts ----------------------- */
  const startAssessment = useCallback(
    (assessmentId: string): InProgressAttempt | null => {
      if (!currentUser) return null;
      const existing = db.inProgressAttempts.find(
        (a) => a.userId === currentUser.id && a.assessmentId === assessmentId,
      );
      if (existing) return existing;
      const assessment = db.assessments.find((a) => a.id === assessmentId);
      if (!assessment) return null;
      const now = new Date();
      const mode: 'standard' | 'adaptive' = assessment.mode ?? 'standard';
      let orderedQuestionIds = [...assessment.questionIds];
      const poolQuestions = assessment.questionIds
        .map((id) => db.questions.find((q) => q.id === id))
        .filter((q): q is DemoQuestion => Boolean(q));

      let adaptiveDifficultyTrace: DifficultyLevel[] | undefined;
      if (mode === 'adaptive' && poolQuestions.length > 0) {
        const starter = poolQuestions.find((q) => q.difficulty === 'medium') ?? poolQuestions[0];
        orderedQuestionIds = [starter.id];
        adaptiveDifficultyTrace = [starter.difficulty];
      } else if (assessment.randomizeOrder && orderedQuestionIds.length > 1) {
        const seedStr = `${currentUser.id}:${assessmentId}:${now.toISOString().slice(0, 10)}`;
        let h = 2166136261;
        for (let i = 0; i < seedStr.length; i++) {
          h ^= seedStr.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        const arr = [...orderedQuestionIds];
        for (let i = arr.length - 1; i > 0; i--) {
          h = Math.imul(h ^ (h >>> 15), 2246822507);
          const j = (h >>> 0) % (i + 1);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        orderedQuestionIds = arr;
      }

      const attempt: InProgressAttempt = {
        attemptId: makeId('att'),
        userId: currentUser.id,
        assessmentId,
        mode,
        orderedQuestionIds,
        adaptiveDifficultyTrace,
        startedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + assessment.durationMinutes * 60_000).toISOString(),
        currentIndex: 0,
        responses: {},
        lastSavedAt: now.toISOString(),
      };
      const wd: WorkDNAEvent = {
        id: makeId('wd'),
        userId: currentUser.id,
        anonymousRef: currentUser.anonymousRef,
        type: 'assessment_started',
        detail: `Started ${mode} assessment: ${assessment.title}`,
        timestamp: now.toISOString(),
      };
      commit((prev) => ({
        ...prev,
        inProgressAttempts: [attempt, ...prev.inProgressAttempts],
        workDNAEvents: [wd, ...prev.workDNAEvents],
      }));
      return attempt;
    },
    [commit, currentUser, db.assessments, db.inProgressAttempts, db.questions],
  );

  const recordAdaptiveStep = useCallback(
    (attemptId: string, orderedQuestionIds: string[], adaptiveDifficultyTrace: DifficultyLevel[]) => {
      commit((prev) => ({
        ...prev,
        inProgressAttempts: prev.inProgressAttempts.map((a) =>
          a.attemptId === attemptId
            ? { ...a, orderedQuestionIds, adaptiveDifficultyTrace, lastSavedAt: new Date().toISOString() }
            : a,
        ),
      }));
    },
    [commit],
  );

  const saveAttemptResponse = useCallback(
    (attemptId: string, response: QuestionResponse, currentIndex: number) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      commit((prev) => {
        const wd: WorkDNAEvent = {
          id: makeId('wd'),
          userId: currentUser.id,
          anonymousRef: currentUser.anonymousRef,
          type: 'answer_saved',
          detail: `Saved response for task ${response.questionId}`,
          timestamp: now,
        };
        return {
          ...prev,
          inProgressAttempts: prev.inProgressAttempts.map((a) =>
            a.attemptId === attemptId
              ? {
                  ...a,
                  currentIndex,
                  lastSavedAt: now,
                  responses: { ...a.responses, [response.questionId]: { ...response, savedAt: now } },
                }
              : a,
          ),
          // Throttle WorkDNA save events slightly to keep store crisp
          workDNAEvents:
            prev.workDNAEvents[0]?.type === 'answer_saved' &&
            prev.workDNAEvents[0]?.userId === currentUser.id &&
            Date.now() - new Date(prev.workDNAEvents[0].timestamp).getTime() < 8000
              ? prev.workDNAEvents
              : [wd, ...prev.workDNAEvents].slice(0, 300),
        };
      });
    },
    [commit, currentUser],
  );

  const abandonAttempt = useCallback(
    (attemptId: string) => {
      commit((prev) => ({
        ...prev,
        inProgressAttempts: prev.inProgressAttempts.filter((a) => a.attemptId !== attemptId),
      }));
    },
    [commit],
  );

  const submitAttempt = useCallback(
    (attemptId: string): AssessmentSubmission | null => {
      if (!currentUser) return null;
      if (submittedGuardRef.current.has(attemptId)) return null;
      const attempt = db.inProgressAttempts.find((a) => a.attemptId === attemptId);
      if (!attempt) return null;
      const assessment = db.assessments.find((a) => a.id === attempt.assessmentId);
      if (!assessment) return null;

      submittedGuardRef.current.add(attemptId);

      const activeIds =
        attempt.mode === 'adaptive' && attempt.orderedQuestionIds && attempt.orderedQuestionIds.length > 0
          ? attempt.orderedQuestionIds
          : assessment.questionIds;
      const questions = activeIds
        .map((id) => db.questions.find((q) => q.id === id))
        .filter((q): q is DemoQuestion => Boolean(q));

      const rubric = db.rubrics.find((r) => r.id === assessment.rubricId) ?? db.rubrics[0];
      const priorAttempts = db.submissions.filter(
        (s) => s.userId === currentUser.id && s.assessmentId === assessment.id,
      ).length;
      const attemptNumber = priorAttempts + 1;
      const now = new Date();
      const durationSeconds = Math.max(1, Math.round((now.getTime() - new Date(attempt.startedAt).getTime()) / 1000));
      const attemptEvents = db.workDNAEvents.filter(
        (e) => e.userId === currentUser.id && new Date(e.timestamp).getTime() >= new Date(attempt.startedAt).getTime() - 2000,
      );

      const evaluated = evaluateAssessmentSubmission(
        assessment,
        questions,
        attempt.responses,
        rubric,
        durationSeconds,
        attemptEvents,
        attemptNumber,
      );

      const mode = attempt.mode ?? assessment.mode ?? 'standard';
      const submissionId = makeId('sub');
      const submission: AssessmentSubmission = {
        id: submissionId,
        assessmentId: assessment.id,
        assessmentTitle: assessment.title,
        userId: currentUser.id,
        anonymousRef: currentUser.anonymousRef,
        roleId: assessment.roleId,
        levelId: assessment.levelId,
        attemptNumber,
        startedAt: attempt.startedAt,
        submittedAt: now.toISOString(),
        durationSeconds,
        responses: attempt.responses,
        evaluations: evaluated.evaluations,
        skillBreakdown: evaluated.skillBreakdown,
        scorePercent: evaluated.scorePercent,
        originalScorePercent: evaluated.scorePercent,
        passed: evaluated.passed,
        passingScorePercent: assessment.passingScorePercent,
        authenticityStatus: evaluated.authenticityStatus,
        authenticityNotes: evaluated.authenticityNotes,
        fairScore: evaluated.fairScore,
        reviewerStatus: evaluated.authenticityStatus === 'consistent' ? 'not_required' : 'pending',
        assessmentSnapshot: {
          version: assessment.version ?? 1,
          mode,
          rubricName: rubric.name,
          difficultyTrace: attempt.adaptiveDifficultyTrace,
          comparabilityNote:
            mode === 'adaptive'
              ? 'Adaptive demo path — difficulty stepped dynamically per answer; scores are indicative and not strictly identical to fixed-form tests.'
              : assessment.randomizeOrder
                ? `Standard fixed-form v${assessment.version ?? 1} with randomized question order for fairness.`
                : `Standard fixed-form v${assessment.version ?? 1} (${rubric.name}).`,
        },
      };

      const wdSubmit: WorkDNAEvent = {
        id: makeId('wd'),
        userId: currentUser.id,
        anonymousRef: currentUser.anonymousRef,
        submissionId,
        type: attemptNumber > 1 ? 'retest_completed' : 'assessment_submitted',
        detail: `${attemptNumber > 1 ? `Retest #${attemptNumber}` : 'Submitted'} ${assessment.title} — ${submission.scorePercent}% (${submission.authenticityStatus})`,
        timestamp: now.toISOString(),
      };

      const newReviewCase: ReviewCase | null =
        evaluated.authenticityStatus !== 'consistent'
          ? {
              id: makeId('rc'),
              submissionId,
              anonymousRef: currentUser.anonymousRef,
              roleId: assessment.roleId,
              assignedReviewerId: 'usr-rev-1',
              reason: 'authenticity_flag',
              status: 'open',
              updatedAt: now.toISOString(),
            }
          : null;

      commit((prev) => {
        const nextSubs = [submission, ...prev.submissions];
        // Sync latest score onto any existing applications by this candidate for matching role
        const nextApps = prev.applications.map((app) => {
          const job = prev.jobs.find((j) => j.id === app.jobId);
          if (app.userId === currentUser.id && job?.roleId === assessment.roleId) {
            return {
              ...app,
              latestScorePercent: Math.max(app.latestScorePercent ?? 0, submission.scorePercent),
              updatedAt: now.toISOString(),
            };
          }
          return app;
        });

        // Recalculate candidate roadmap automatically if one exists
        const prof = prev.profiles.find((p) => p.userId === currentUser.id);
        let nextRoadmaps = prev.roadmaps;
        if (prof) {
          const existingRm = prev.roadmaps.find((r) => r.userId === currentUser.id);
          const report = analyzeSkillGaps(prof, nextSubs);
          const refreshed = generateLearningRoadmap(report, prev.resources, existingRm?.topics ?? [], submissionId);
          nextRoadmaps = existingRm
            ? prev.roadmaps.map((r) => (r.userId === currentUser.id ? refreshed : r))
            : [refreshed, ...prev.roadmaps];
        }

        return {
          ...prev,
          inProgressAttempts: prev.inProgressAttempts.filter((a) => a.attemptId !== attemptId),
          submissions: nextSubs,
          applications: nextApps,
          roadmaps: nextRoadmaps,
          workDNAEvents: [wdSubmit, ...prev.workDNAEvents],
          reviewCases: newReviewCase ? [newReviewCase, ...prev.reviewCases] : prev.reviewCases,
          notifications: appendNotification(prev, {
            targetRole: newReviewCase ? 'reviewer' : 'employer',
            title: newReviewCase ? 'Authenticity flag queued' : 'New assessment submission',
            message: `${currentUser.anonymousRef} completed ${assessment.title} (${submission.scorePercent}% · ${submission.authenticityStatus}).`,
            tone: newReviewCase ? 'warning' : 'success',
          }),
          auditEvents: appendAudit(
            prev,
            'ASSESSMENT_SUBMITTED',
            'submission',
            submissionId,
            `${currentUser.anonymousRef} scored ${submission.scorePercent}% on ${assessment.title} (${submission.authenticityStatus}).`,
          ),
        };
      });

      return submission;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser, db.assessments, db.inProgressAttempts, db.questions, db.rubrics, db.submissions, db.workDNAEvents],
  );

  const createQuickCustomAssessment = useCallback(
    (params: {
      roleId: string;
      levelId: string;
      difficulty: DifficultyLevel;
      questionCount: number;
      durationMinutes: number;
    }): DemoAssessment => {
      const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === params.roleId) ?? ROLE_CATALOGUE_REFERENCE[0];
      const level = role.levels.find((l) => l.id === params.levelId) ?? role.levels[0];
      const approved = db.questions.filter((q) => q.approvalStatus === 'approved' && q.roleId === params.roleId);
      const fallback = approved.length >= params.questionCount ? approved : [...approved, ...db.questions.filter((q) => q.approvalStatus === 'approved' && q.roleId !== params.roleId)];

      let chosen = fallback.slice(0, params.questionCount);
      const generatedExtras: DemoQuestion[] = [];
      if (chosen.length < params.questionCount) {
        const needed = params.questionCount - chosen.length;
        for (let i = 0; i < needed; i++) {
          const sk = role.coreSkills[i % role.coreSkills.length];
          const [g] = generateQuestionsFromParams(
            {
              roleId: role.id,
              skill: sk,
              difficulty: params.difficulty,
              type: i % 2 === 0 ? 'mcq' : 'scenario',
              count: 1,
              seed: Date.now() + i * 37,
              createdBy: currentUser?.id ?? 'system',
            },
            db.questions,
          );
          if (g) generatedExtras.push({ ...g, approvalStatus: 'approved' });
        }
        chosen = [...chosen, ...generatedExtras];
      }

      const assessment: DemoAssessment = {
        id: makeId('asm-custom'),
        title: `${role.title} (${level.label}) — Practice Check`,
        roleId: role.id,
        levelId: level.id,
        kind: 'practice',
        difficulty: params.difficulty,
        durationMinutes: params.durationMinutes,
        passingScorePercent: 65,
        questionIds: chosen.map((q) => q.id),
        rubricId: db.rubrics[0].id,
        status: 'approved',
        createdBy: currentUser?.id ?? 'system',
        createdAt: new Date().toISOString(),
      };

      commit((prev) => ({
        ...prev,
        questions: generatedExtras.length > 0 ? [...generatedExtras, ...prev.questions] : prev.questions,
        assessments: [assessment, ...prev.assessments],
      }));
      return assessment;
    },
    [commit, currentUser, db.questions, db.rubrics],
  );

  const logCodeRun = useCallback(
    (record: Omit<CodeRunRecord, 'id' | 'createdAt'>) => {
      const full: CodeRunRecord = {
        ...record,
        id: makeId('run'),
        createdAt: new Date().toISOString(),
      };
      commit((prev) => ({
        ...prev,
        codeRuns: [full, ...prev.codeRuns].slice(0, 60),
      }));
    },
    [commit],
  );

  /* -------------------------- Intelligence & Roadmap ----------------------- */
  const generateAndSaveRoadmap = useCallback(
    (sourceSubmissionId?: string): LearningRoadmap | null => {
      if (!currentProfile) return null;
      const report = analyzeSkillGaps(currentProfile, db.submissions);
      const existing = db.roadmaps.find((r) => r.userId === currentProfile.userId);
      const roadmap = generateLearningRoadmap(report, db.resources, existing?.topics ?? [], sourceSubmissionId);
      commit((prev) => ({
        ...prev,
        roadmaps: existing
          ? prev.roadmaps.map((r) => (r.userId === currentProfile.userId ? roadmap : r))
          : [roadmap, ...prev.roadmaps],
      }));
      return roadmap;
    },
    [commit, currentProfile, db.resources, db.roadmaps, db.submissions],
  );

  const toggleRoadmapTopic = useCallback(
    (roadmapId: string, topicId: string) => {
      commit((prev) => ({
        ...prev,
        roadmaps: prev.roadmaps.map((rm) => {
          if (rm.id !== roadmapId) return rm;
          const topics = rm.topics.map((t) => (t.id === topicId ? { ...t, completed: !t.completed } : t));
          const done = topics.filter((t) => t.completed).length;
          return { ...rm, topics, progressPercent: topics.length > 0 ? Math.round((done / topics.length) * 100) : 0 };
        }),
      }));
    },
    [commit],
  );

  const generateQuestionsToBank = useCallback(
    (params: {
      roleId: string;
      skill: string;
      subtopic?: string;
      difficulty: DifficultyLevel;
      type: DemoQuestionType;
      count: number;
      seed: number;
    }): DemoQuestion[] => {
      const items = generateQuestionsFromParams(
        { ...params, createdBy: currentUser?.id ?? 'system' },
        db.questions,
      );
      commit((prev) => ({
        ...prev,
        questions: [...items, ...prev.questions],
        auditEvents: appendAudit(
          prev,
          'QUESTIONS_GENERATED_DRAFT',
          'question_bank',
          params.roleId,
          `Generated ${items.length} draft ${params.type} question(s) for ${params.skill} via Demo Intelligence Engine.`,
        ),
      }));
      return items;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser, db.questions],
  );

  /* -------------------------- Skill Defense & Appeal ----------------------- */
  const submitSkillDefense = useCallback(
    (submissionId: string, responses: Record<string, string>) => {
      if (!currentUser) return;
      const sub = db.submissions.find((s) => s.id === submissionId);
      if (!sub) return;
      const relevant = db.skillDefenseBank.filter((q) => q.roleId === sub.roleId);
      const bank = relevant.length > 0 ? relevant : db.skillDefenseBank.slice(0, 2);
      const attempt = evaluateSkillDefenseAttempt(currentUser.id, currentUser.anonymousRef, submissionId, bank, responses);
      commit((prev) => ({
        ...prev,
        skillDefenseAttempts: [attempt, ...prev.skillDefenseAttempts],
        workDNAEvents: [
          {
            id: makeId('wd'),
            userId: currentUser.id,
            anonymousRef: currentUser.anonymousRef,
            submissionId,
            type: 'skill_defense_submitted',
            detail: `Completed follow-up Skill Defense (provisional rubric avg ${attempt.averageScore}%).`,
            timestamp: attempt.submittedAt,
          },
          ...prev.workDNAEvents,
        ],
      }));
    },
    [commit, currentUser, db.skillDefenseBank, db.submissions],
  );

  const submitAppeal = useCallback(
    (submissionId: string, reason: string) => {
      if (!currentUser || !reason.trim()) return;
      const sub = db.submissions.find((s) => s.id === submissionId);
      if (!sub) return;
      const now = new Date().toISOString();
      commit((prev) => {
        const exists = prev.reviewCases.some((c) => c.submissionId === submissionId);
        const rc: ReviewCase = {
          id: makeId('rc'),
          submissionId,
          anonymousRef: currentUser.anonymousRef,
          roleId: sub.roleId,
          assignedReviewerId: 'usr-rev-1',
          reason: 'appeal',
          status: 'open',
          updatedAt: now,
        };
        return {
          ...prev,
          submissions: prev.submissions.map((s) =>
            s.id === submissionId ? { ...s, reviewerStatus: 'appealed', appealReason: reason.trim() } : s,
          ),
          reviewCases: exists
            ? prev.reviewCases.map((c) =>
                c.submissionId === submissionId ? { ...c, reason: 'appeal', status: 'open', updatedAt: now } : c,
              )
            : [rc, ...prev.reviewCases],
          notifications: appendNotification(prev, {
            targetRole: 'reviewer',
            title: 'Candidate appeal opened',
            message: `${currentUser.anonymousRef} appealed ${sub.assessmentTitle}.`,
            tone: 'warning',
          }),
          auditEvents: appendAudit(prev, 'APPEAL_SUBMITTED', 'submission', submissionId, `Appeal submitted by ${currentUser.anonymousRef}.`),
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser, db.submissions],
  );

  /* ----------------------------- Certificates ------------------------------ */
  const issueCertificateIfEligible = useCallback(
    (submissionId: string): { ok: boolean; certificate?: DemoCertificate; reason?: string } => {
      if (!currentUser) return { ok: false, reason: 'Sign in required.' };
      const existing = db.certificates.find((c) => c.submissionId === submissionId);
      if (existing) return { ok: true, certificate: existing };
      const sub = db.submissions.find((s) => s.id === submissionId && s.userId === currentUser.id);
      if (!sub) return { ok: false, reason: 'Submission not found.' };
      if (!sub.passed) return { ok: false, reason: `Score (${sub.scorePercent}%) has not met the ${sub.passingScorePercent}% passing threshold.` };
      if (sub.reviewerStatus === 'pending' || sub.reviewerStatus === 'appealed') {
        return { ok: false, reason: 'Submission is awaiting human review clearance before demo certificate issuance.' };
      }

      const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === sub.roleId) ?? ROLE_CATALOGUE_REFERENCE[0];
      const level = role.levels.find((l) => l.id === sub.levelId) ?? role.levels[0];
      const credId = `SA-DEMO-${role.slug.slice(0, 3).toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 8999)}`;
      const issuedDate = new Date();
      const expiresDate = new Date(issuedDate.getTime() + 365 * 24 * 60 * 60 * 1000);
      const cert: DemoCertificate = {
        id: makeId('cert'),
        credentialId: credId,
        userId: currentUser.id,
        anonymousRef: currentUser.anonymousRef,
        candidateDisplayName: currentUser.fullName,
        roleId: role.id,
        roleTitle: role.title,
        levelLabel: level.label,
        assessmentId: sub.assessmentId,
        assessmentTitle: sub.assessmentTitle,
        submissionId: sub.id,
        scorePercent: sub.scorePercent,
        issuedAt: issuedDate.toISOString(),
        expiresAt: expiresDate.toISOString(),
        status: 'demo_issued',
        verificationHash: demoHashString(`${credId}|${sub.scorePercent}|${currentUser.id}`),
      };

      commit((prev) => ({
        ...prev,
        certificates: [cert, ...prev.certificates],
        notifications: appendNotification(prev, {
          targetUserId: currentUser.id,
          title: 'Demo certificate issued',
          message: `Skill Passport certificate ${credId} issued for ${role.title} (${sub.scorePercent}%). Valid 1 year in local demo.`,
          tone: 'success',
        }),
        auditEvents: appendAudit(prev, 'DEMO_CERTIFICATE_ISSUED', 'certificate', credId, `Issued non-official demo certificate (${sub.scorePercent}%).`),
      }));
      return { ok: true, certificate: cert };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser, db.certificates, db.submissions],
  );

  const revokeCertificate = useCallback(
    (certId: string, reason: string) => {
      commit((prev) => {
        const target = prev.certificates.find((c) => c.id === certId);
        return {
          ...prev,
          certificates: prev.certificates.map((c) =>
            c.id === certId
              ? { ...c, status: 'revoked', revocationReason: reason.trim() || 'Revoked during admin moderation.' }
              : c,
          ),
          notifications: target
            ? appendNotification(prev, {
                targetUserId: target.userId,
                title: 'Certificate revoked',
                message: `${target.credentialId} was revoked in demo moderation: ${reason.trim() || 'Admin action'}.`,
                tone: 'warning',
              })
            : prev.notifications,
          auditEvents: appendAudit(prev, 'CERTIFICATE_REVOKED', 'certificate', certId, `Revoked ${target?.credentialId ?? certId}: ${reason}`),
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  /* -------------------------- Jobs & Applications -------------------------- */
  const applyToJob = useCallback(
    (jobId: string, matchPercent: number, latestScorePercent: number | null) => {
      if (!currentUser) return { ok: false };
      if (db.applications.some((a) => a.jobId === jobId && a.userId === currentUser.id)) {
        return { ok: true, alreadyApplied: true };
      }
      const job = db.jobs.find((j) => j.id === jobId);
      if (!job) return { ok: false };
      const now = new Date().toISOString();
      const appId = makeId('app');
      const initialEntry: ApplicationStatusEntry = {
        status: 'applied',
        note: 'Blind application submitted using anonymous ref.',
        actorRole: 'candidate',
        timestamp: now,
      };
      commit((prev) => ({
        ...prev,
        applications: [
          {
            id: appId,
            jobId,
            companyId: job.companyId,
            userId: currentUser.id,
            anonymousRef: currentUser.anonymousRef,
            status: 'applied',
            statusHistory: [initialEntry],
            matchPercent,
            latestScorePercent,
            identityRevealed: false,
            appliedAt: now,
            updatedAt: now,
          },
          ...prev.applications,
        ],
        notifications: appendNotification(prev, {
          targetRole: 'employer',
          title: 'New blind application',
          message: `${currentUser.anonymousRef} applied to ${job.title} (${matchPercent}% match).`,
          tone: 'info',
        }),
        auditEvents: appendAudit(prev, 'JOB_APPLICATION_SUBMITTED', 'application', appId, `${currentUser.anonymousRef} applied blindly to ${job.title}.`),
      }));
      return { ok: true };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser, db.applications, db.jobs],
  );

  const updateApplicationStatus = useCallback(
    (applicationId: string, status: ApplicationStatus, note?: string) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const target = prev.applications.find((a) => a.id === applicationId);
        const job = prev.jobs.find((j) => j.id === target?.jobId);
        const entry: ApplicationStatusEntry = {
          status,
          note: note?.trim() || undefined,
          actorRole: currentUser?.role ?? 'employer',
          timestamp: now,
        };
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId
              ? {
                  ...a,
                  status,
                  statusHistory: [...(a.statusHistory ?? []), entry],
                  employerNote: note ?? a.employerNote,
                  updatedAt: now,
                }
              : a,
          ),
          notifications: target
            ? appendNotification(prev, {
                targetUserId: target.userId,
                title: `Application ${status.replace(/_/g, ' ')}`,
                message: `Your application for ${job?.title ?? 'a role'} moved to ${status.replace(/_/g, ' ')}${note ? ` — "${note}"` : '.'}`,
                tone: status === 'shortlisted' || status === 'interview' ? 'success' : status === 'rejected' ? 'warning' : 'info',
              })
            : prev.notifications,
          auditEvents: appendAudit(
            prev,
            `CANDIDATE_${status.toUpperCase()}`,
            'application',
            applicationId,
            `Updated status for ${target?.anonymousRef ?? applicationId} to ${status}${note ? ` — "${note}"` : ''}.`,
          ),
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser],
  );

  const revealCandidateIdentity = useCallback(
    (applicationId: string, reason: string) => {
      commit((prev) => {
        const target = prev.applications.find((a) => a.id === applicationId);
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId
              ? {
                  ...a,
                  identityRevealed: true,
                  identityRevealedAt: new Date().toISOString(),
                  identityRevealedBy: currentUser?.fullName ?? 'Demo Employer',
                  updatedAt: new Date().toISOString(),
                }
              : a,
          ),
          auditEvents: appendAudit(
            prev,
            'DEMO_IDENTITY_REVEALED',
            'application',
            applicationId,
            `Authorized demo identity reveal for ${target?.anonymousRef ?? applicationId}. Reason: ${reason}`,
          ),
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser],
  );

  /* ----------------------------- Employer CRUD ----------------------------- */
  const saveJob = useCallback(
    (job: Omit<DemoJob, 'id' | 'createdAt'> & { id?: string }): DemoJob => {
      const saved: DemoJob = {
        ...job,
        id: job.id ?? makeId('job'),
        createdAt: new Date().toISOString(),
      };
      commit((prev) => {
        const exists = prev.jobs.some((j) => j.id === saved.id);
        return {
          ...prev,
          jobs: exists ? prev.jobs.map((j) => (j.id === saved.id ? saved : j)) : [saved, ...prev.jobs],
          auditEvents: appendAudit(prev, exists ? 'JOB_UPDATED' : 'JOB_CREATED', 'job', saved.id, `${saved.title} (${saved.status})`),
        };
      });
      return saved;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  const deleteJob = useCallback(
    (jobId: string) => {
      commit((prev) => ({
        ...prev,
        jobs: prev.jobs.filter((j) => j.id !== jobId),
        auditEvents: appendAudit(prev, 'JOB_DELETED', 'job', jobId, 'Removed sample job listing.'),
      }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  const saveQuestion = useCallback(
    (q: Omit<DemoQuestion, 'id' | 'createdAt' | 'createdBy'> & { id?: string }): DemoQuestion => {
      const saved: DemoQuestion = {
        ...q,
        id: q.id ?? makeId('q'),
        createdBy: currentUser?.id ?? 'system',
        createdAt: new Date().toISOString(),
        version: q.version ?? 1,
      };
      commit((prev) => {
        const existing = prev.questions.find((x) => x.id === saved.id);
        const versioned = existing ? { ...saved, version: (existing.version ?? 1) + 1 } : saved;
        return {
          ...prev,
          questions: existing
            ? prev.questions.map((x) => (x.id === saved.id ? versioned : x))
            : [versioned, ...prev.questions],
          auditEvents: appendAudit(
            prev,
            existing ? 'QUESTION_UPDATED' : 'QUESTION_ADDED',
            'question',
            saved.id,
            `${saved.skill} (${saved.type}) v${versioned.version}`,
          ),
        };
      });
      return saved;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser],
  );

  const setQuestionApproval = useCallback(
    (questionId: string, status: ApprovalState) => {
      commit((prev) => ({
        ...prev,
        questions: prev.questions.map((q) => (q.id === questionId ? { ...q, approvalStatus: status } : q)),
        auditEvents: appendAudit(prev, 'QUESTION_MODERATION', 'question', questionId, `Question marked ${status}.`),
      }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  const saveAssessment = useCallback(
    (a: Omit<DemoAssessment, 'id' | 'createdAt' | 'createdBy'> & { id?: string }): DemoAssessment => {
      const saved: DemoAssessment = {
        ...a,
        id: a.id ?? makeId('asm'),
        createdBy: currentUser?.id ?? 'system',
        createdAt: new Date().toISOString(),
      };
      commit((prev) => {
        const exists = prev.assessments.some((x) => x.id === saved.id);
        return {
          ...prev,
          assessments: exists ? prev.assessments.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...prev.assessments],
          auditEvents: appendAudit(prev, exists ? 'ASSESSMENT_UPDATED' : 'ASSESSMENT_CREATED', 'assessment', saved.id, `${saved.title} (${saved.status})`),
        };
      });
      return saved;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser],
  );

  const updateCompany = useCallback(
    (companyId: string, patch: Partial<DemoCompany>) => {
      commit((prev) => ({
        ...prev,
        companies: prev.companies.map((c) => (c.id === companyId ? { ...c, ...patch } : c)),
        auditEvents: appendAudit(prev, 'COMPANY_UPDATED', 'company', companyId, 'Updated demo company settings.'),
      }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  /* -------------------------------- Reviewer ------------------------------- */
  const resolveReviewCase = useCallback(
    (payload: {
      caseId: string;
      decision: NonNullable<ReviewCase['decision']>;
      decisionNote: string;
      adjustedCriterionScores?: Record<string, number>;
      adjustmentReason?: string;
    }) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const rc = prev.reviewCases.find((c) => c.id === payload.caseId);
        if (!rc) return prev;
        const rubric = prev.rubrics[0];

        return {
          ...prev,
          reviewCases: prev.reviewCases.map((c) =>
            c.id === payload.caseId
              ? { ...c, status: 'resolved', decision: payload.decision, decisionNote: payload.decisionNote, updatedAt: now }
              : c,
          ),
          submissions: prev.submissions.map((sub) => {
            if (sub.id !== rc.submissionId) return sub;
            let nextFair = sub.fairScore;
            let nextScore = sub.scorePercent;
            if (payload.decision === 'score_adjusted' && payload.adjustedCriterionScores && payload.adjustmentReason) {
              nextFair = calculateFairScore(
                rubric,
                payload.adjustedCriterionScores,
                sub.originalScorePercent,
                { reason: payload.adjustmentReason, reviewerUserId: currentUser?.id ?? 'usr-rev-1' },
                sub.fairScore.recommendations,
              );
              nextScore = nextFair.totalPercent;
            }
            return {
              ...sub,
              scorePercent: nextScore,
              passed: nextScore >= sub.passingScorePercent,
              fairScore: nextFair,
              reviewerStatus: 'reviewed',
              reviewerNotes: payload.decisionNote,
            };
          }),
          notifications: (() => {
            const sub = prev.submissions.find((s) => s.id === rc.submissionId);
            if (!sub) return prev.notifications;
            return appendNotification(prev, {
              targetUserId: sub.userId,
              title: 'Review decision recorded',
              message: `${sub.assessmentTitle}: ${payload.decision.replace(/_/g, ' ')} — ${payload.decisionNote}`,
              tone: payload.decision === 'retest_requested' ? 'warning' : 'success',
            });
          })(),
          auditEvents: appendAudit(
            prev,
            `REVIEW_${payload.decision.toUpperCase()}`,
            'review_case',
            payload.caseId,
            `${rc.anonymousRef}: ${payload.decisionNote}${payload.adjustmentReason ? ` | Adjustment reason: ${payload.adjustmentReason}` : ''}`,
          ),
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit, currentUser],
  );

  /* --------------------------------- Admin --------------------------------- */
  const setCompanyVerification = useCallback(
    (companyId: string, status: DemoCompany['verificationStatus'], note?: string) => {
      commit((prev) => {
        const comp = prev.companies.find((c) => c.id === companyId);
        return {
          ...prev,
          companies: prev.companies.map((c) =>
            c.id === companyId
              ? { ...c, verificationStatus: status, verificationNote: note?.trim() ?? c.verificationNote }
              : c,
          ),
          notifications: appendNotification(prev, {
            targetRole: 'employer',
            title: 'Company verification updated',
            message: `${comp?.name ?? companyId} is now ${status.replace(/_/g, ' ')}${note?.trim() ? `: ${note.trim()}` : '.'}`,
            tone: status === 'verified' ? 'success' : status === 'rejected' || status === 'suspended' ? 'warning' : 'info',
          }),
          auditEvents: appendAudit(prev, 'COMPANY_VERIFICATION_UPDATED', 'company', companyId, `Status changed to ${status}${note ? ` (${note})` : ''}.`),
        };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  const setAssessmentApproval = useCallback(
    (assessmentId: string, status: ApprovalState) => {
      commit((prev) => ({
        ...prev,
        assessments: prev.assessments.map((a) => (a.id === assessmentId ? { ...a, status } : a)),
        auditEvents: appendAudit(prev, 'ASSESSMENT_MODERATION', 'assessment', assessmentId, `Assessment marked ${status}.`),
      }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commit],
  );

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      commit((prev) => ({
        ...prev,
        notifications: (prev.notifications ?? []).map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
      }));
    },
    [commit],
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    commit((prev) => ({
      ...prev,
      notifications: (prev.notifications ?? []).map((n) => {
        const applies = n.targetUserId === currentUser.id || n.targetRole === currentUser.role || currentUser.role === 'admin';
        return applies ? { ...n, read: true } : n;
      }),
    }));
  }, [commit, currentUser]);

  const resetAllDemoData = useCallback(async () => {
    await clearDemoDatabase();
    const seed = createInitialSeedState();
    setDb(seed);
    await saveDemoDatabase(seed);
    setSession(null);
    saveDemoSession(null);
    submittedGuardRef.current.clear();
  }, []);

  const exportBackupJson = useCallback(() => JSON.stringify(db, null, 2), [db]);

  const importBackupJson = useCallback(
    (rawText: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawText) as unknown;
        if (!validateImportedBackup(parsed)) {
          return { ok: false, error: 'Backup JSON failed schema validation. Existing demo data preserved.' };
        }
        setDb(parsed);
        void saveDemoDatabase(parsed);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON backup file.' };
      }
    },
    [],
  );

  const value: DemoContextValue = {
    ready,
    storageEngine,
    db,
    session,
    currentUser,
    currentProfile,
    googleSigningIn,
    login,
    register,
    loginAsDemoRole,
    signInWithGoogle,
    logout,
    updateProfile,
    addProjectEvidence,
    removeProjectEvidence,
    reviewProjectEvidence,
    addExperienceItem,
    toggleSavedJob,
    startAssessment,
    saveAttemptResponse,
    recordAdaptiveStep,
    submitAttempt,
    abandonAttempt,
    createQuickCustomAssessment,
    logCodeRun,
    generateAndSaveRoadmap,
    toggleRoadmapTopic,
    generateQuestionsToBank,
    submitSkillDefense,
    submitAppeal,
    issueCertificateIfEligible,
    revokeCertificate,
    applyToJob,
    updateApplicationStatus,
    revealCandidateIdentity,
    saveJob,
    deleteJob,
    saveQuestion,
    setQuestionApproval,
    saveAssessment,
    updateCompany,
    resolveReviewCase,
    setCompanyVerification,
    setAssessmentApproval,
    markNotificationRead,
    markAllNotificationsRead,
    resetAllDemoData,
    exportBackupJson,
    importBackupJson,
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used within DemoProvider');
  return ctx;
}

export function getRoleLabel(roleId: string): string {
  return ROLE_CATALOGUE_REFERENCE.find((r) => r.id === roleId)?.title ?? roleId;
}

export function getLevelLabel(roleId: string, levelId: string): string {
  const role = ROLE_CATALOGUE_REFERENCE.find((r) => r.id === roleId);
  return role?.levels.find((l) => l.id === levelId)?.label ?? levelId;
}

export const SUPPORTED_CODE_LANGUAGES: Array<{ id: CodeLanguage; label: string; realWorker: boolean }> = [
  { id: 'javascript', label: 'JavaScript (ES2022)', realWorker: true },
  { id: 'python', label: 'Python 3', realWorker: false },
  { id: 'sql', label: 'SQL', realWorker: false },
  { id: 'typescript', label: 'TypeScript', realWorker: false },
  { id: 'java', label: 'Java', realWorker: false },
  { id: 'cpp', label: 'C++', realWorker: false },
  { id: 'c', label: 'C', realWorker: false },
];
