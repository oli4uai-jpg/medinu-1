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
  writeBatch,
} from 'firebase/firestore';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  sanitizeEmail,
  sanitizeFirestoreId,
  truncateText,
} from '../lib/firebase';

interface FirebaseContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  isFirebaseAdmin: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutFirebase: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const isFirebaseAdmin = Boolean(
    firebaseUser?.emailVerified &&
      firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );

  const ensureUserProfileDocs = useCallback(async (user: User) => {
    if (!user.emailVerified) return;
    const uid = sanitizeFirestoreId(user.uid, 'usr');
    const publicRef = doc(db, 'users', uid);
    const privateRef = doc(db, 'users', uid, 'private', 'info');

    try {
      const existing = await getDoc(publicRef);
      if (existing.exists()) return;

      const batch = writeBatch(db);
      const isAdminUser = user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
      batch.set(publicRef, {
        uid,
        displayName: truncateText(user.displayName || user.email?.split('@')[0], 120, 'CSC User'),
        role: isAdminUser ? 'admin' : 'student',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(privateRef, {
        ownerId: uid,
        email: sanitizeEmail(user.email),
        mobile: '',
        preferredCountry: 'India',
        shortlistedIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      // Surface structured Firestore error for diagnostics without crashing initial mount
      try {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
      } catch (wrapped) {
        setAuthError(wrapped instanceof Error ? wrapped.message : String(wrapped));
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void ensureUserProfileDocs(user);
      }
    });
    return () => unsubscribe();
  }, [ensureUserProfileDocs]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await ensureUserProfileDocs(result.user);
      }
      return result.user;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      setAuthError(msg);
      return null;
    } finally {
      setSigningIn(false);
    }
  }, [ensureUserProfileDocs]);

  const signOutFirebase = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const value = useMemo<FirebaseContextValue>(
    () => ({
      firebaseUser,
      authReady,
      isFirebaseAdmin,
      authError,
      signingIn,
      signInWithGoogle,
      signOutFirebase,
    }),
    [firebaseUser, authReady, isFirebaseAdmin, authError, signingIn, signInWithGoogle, signOutFirebase]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
