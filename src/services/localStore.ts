/**
 * Centralized local persistence layer for Skill-Aegis Functional Demo.
 *
 * Uses IndexedDB as the primary structured store with a safe localStorage fallback
 * when IndexedDB is restricted (e.g., private browsing iframes).
 *
 * Backend-readiness: UI components MUST NOT read/write storage directly.
 * All data operations go through DemoContext -> localStore so a future backend
 * API client can drop in cleanly.
 */

import type { DemoDatabaseState, DemoSession } from '../types/demo';

const IDB_NAME = 'skill_aegis_demo_db';
const IDB_VERSION = 1;
const IDB_STORE = 'app_state';
const IDB_KEY = 'primary_state_v1';
const FALLBACK_KEY = 'skill_aegis_demo_state_fallback_v1';
const SESSION_KEY = 'skill_aegis_demo_session_v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function isValidState(value: unknown): value is DemoDatabaseState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<DemoDatabaseState>;
  return (
    v.schemaVersion === 1 &&
    Array.isArray(v.users) &&
    Array.isArray(v.profiles) &&
    Array.isArray(v.questions) &&
    Array.isArray(v.assessments) &&
    Array.isArray(v.jobs)
  );
}

export async function loadDemoDatabase(): Promise<{
  state: DemoDatabaseState | null;
  engine: 'indexeddb' | 'localstorage_fallback';
}> {
  try {
    const db = await openDatabase();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (isValidState(record)) {
      return { state: record, engine: 'indexeddb' };
    }
    return { state: null, engine: 'indexeddb' };
  } catch {
    try {
      const raw = window.localStorage.getItem(FALLBACK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (isValidState(parsed)) {
          return { state: parsed, engine: 'localstorage_fallback' };
        }
      }
    } catch {
      // Ignore parse/storage errors
    }
    return { state: null, engine: 'localstorage_fallback' };
  }
}

export async function saveDemoDatabase(state: DemoDatabaseState): Promise<'indexeddb' | 'localstorage_fallback'> {
  const stamped: DemoDatabaseState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.put(stamped, IDB_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
    return 'indexeddb';
  } catch {
    try {
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(stamped));
    } catch {
      // Quota or restricted mode
    }
    return 'localstorage_fallback';
  }
}

export async function clearDemoDatabase(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const req = tx.objectStore(IDB_STORE).delete(IDB_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Ignore
  }
  try {
    window.localStorage.removeItem(FALLBACK_KEY);
  } catch {
    // Ignore
  }
}

export function loadDemoSession(): DemoSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoSession>;
    if (
      typeof parsed?.userId === 'string' &&
      (parsed.role === 'candidate' ||
        parsed.role === 'employer' ||
        parsed.role === 'reviewer' ||
        parsed.role === 'admin')
    ) {
      return {
        userId: parsed.userId,
        role: parsed.role,
        loggedInAt: typeof parsed.loggedInAt === 'string' ? parsed.loggedInAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDemoSession(session: DemoSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore
  }
}

/**
 * Deterministic lightweight hash strictly for demonstration passwords and credential previews.
 * NOT cryptographic password security — production requires server-side Argon2/scrypt/Auth.
 */
export function demoHashString(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `demo_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function validateImportedBackup(raw: unknown): raw is DemoDatabaseState {
  return isValidState(raw);
}
