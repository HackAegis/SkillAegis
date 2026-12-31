/**
 * Lightweight Firebase Authentication helper (Google Sign-In only).
 *
 * Uses the provisioned Firebase project (`hackaegis-certi-auth`) strictly for
 * user authentication via Google Sign-In while all application data remains
 * local in IndexedDB for this functional demo phase.
 */

import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const firebaseAuth = getAuth(app);
export const firebaseGoogleProvider = new GoogleAuthProvider();
firebaseGoogleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithFirebaseGoogle(): Promise<User> {
  const credential = await signInWithPopup(firebaseAuth, firebaseGoogleProvider);
  return credential.user;
}

export async function signOutFromFirebase(): Promise<void> {
  if (firebaseAuth.currentUser) {
    await signOut(firebaseAuth);
  }
}

export function subscribeFirebaseAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(firebaseAuth, callback);
}
