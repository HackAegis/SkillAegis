import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './client';
import type { SupportedLanguage, UserRole } from '../types/domain';

export interface UserAccountDoc {
  userId: string;
  role: UserRole;
  anonymousRef: string;
  preferredLanguage: SupportedLanguage;
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  account: UserAccountDoc | null;
  isAdmin: boolean;
  authError: string | null;
  signingIn: boolean;
  connectionState: 'checking' | 'online' | 'offline' | 'permission_checked';
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateAccountLanguage: (lang: SupportedLanguage) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function deriveAnonymousRef(uid: string): string {
  // Deterministic SA-[A-Z0-9]{8} matching firebase-blueprint.json pattern ^SA-[A-Z0-9]{4,12}$
  let hash = 2166136261;
  for (let i = 0; i < uid.length; i++) {
    hash ^= uid.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const token = (hash >>> 0).toString(36).toUpperCase().padStart(8, '0').slice(0, 8);
  return `SA-${token}`;
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<UserAccountDoc | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [connectionState, setConnectionState] = useState<
    'checking' | 'online' | 'offline' | 'permission_checked'
  >('checking');

  useEffect(() => {
    void testConnection().then((status) => {
      setConnectionState(status);
    });
  }, []);

  const ensureUserProvisioned = useCallback(async (fbUser: User) => {
    const userPath = `users/${fbUser.uid}`;
    try {
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      let resolved: UserAccountDoc;
      if (!snap.exists()) {
        const anonymousRef = deriveAnonymousRef(fbUser.uid);
        await setDoc(userRef, {
          userId: fbUser.uid,
          role: 'candidate',
          anonymousRef,
          preferredLanguage: 'en',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        resolved = {
          userId: fbUser.uid,
          role: 'candidate',
          anonymousRef,
          preferredLanguage: 'en',
        };

        // Initialize segregated Identity Vault document (owner/admin read only)
        if (fbUser.email) {
          const vaultRef = doc(db, 'users', fbUser.uid, 'private', 'identity');
          const safeName = (fbUser.displayName?.trim() || fbUser.email.split('@')[0] || 'Candidate').slice(0, 120);
          await setDoc(vaultRef, {
            ownerId: fbUser.uid,
            fullName: safeName,
            email: fbUser.email.slice(0, 254),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        const d = snap.data();
        resolved = {
          userId: String(d.userId),
          role: (d.role as UserRole) ?? 'candidate',
          anonymousRef: String(d.anonymousRef),
          preferredLanguage: (d.preferredLanguage as SupportedLanguage) ?? 'en',
        };
      }

      setAccount(resolved);

      // Check admin marker doc (bootstrapped admin email also checked safely with emailVerified)
      if (fbUser.emailVerified && fbUser.email === 'kartikyadav8625@gmail.com') {
        setIsAdmin(true);
      } else if (fbUser.emailVerified) {
        const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        setIsAdmin(adminSnap.exists());
      } else {
        setIsAdmin(false);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthError(null);
      if (fbUser && fbUser.emailVerified) {
        try {
          await ensureUserProvisioned(fbUser);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load account.');
        }
      } else {
        setAccount(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [ensureUserProvisioned]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled or failed.';
      setAuthError(msg);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      setAccount(null);
      setIsAdmin(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to sign out.');
    }
  }, []);

  const updateAccountLanguage = useCallback(
    async (lang: SupportedLanguage) => {
      if (!user || !account) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          preferredLanguage: lang,
          updatedAt: serverTimestamp(),
        });
        setAccount((prev) => (prev ? { ...prev, preferredLanguage: lang } : prev));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, account],
  );

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        account,
        isAdmin,
        authError,
        signingIn,
        connectionState,
        signInWithGoogle,
        signOutUser,
        updateAccountLanguage,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
