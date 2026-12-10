import React, { createContext, useContext, useEffect, useState } from 'react';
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
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  FIELD_LIMITS,
  ROLE_PERMISSIONS,
  sanitizeStr,
  type ModuleKey,
  type UserProfile,
  type UserRole,
} from '../types/rukem';
import { emailToInviteId } from '../utils/format';

const BOOTSTRAP_ADMIN_EMAIL = 'haisah.rudi@gmail.com';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  activeRole: UserRole | null;
  previewRole: UserRole | null;
  setPreviewRole: (role: UserRole | null) => void;
  pendingAccess: boolean;
  deactivated: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  canReadModule: (moduleKey: ModuleKey) => boolean;
  canWriteModule: (moduleKey: ModuleKey) => boolean;
  reloadProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [previewRole, setPreviewRole] = useState<UserRole | null>(null);
  const [pendingAccess, setPendingAccess] = useState(false);
  const [deactivated, setDeactivated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const resolveUserProfile = async (user: User) => {
    setAuthError(null);
    setPendingAccess(false);
    setDeactivated(false);

    if (!user.email || !user.emailVerified) {
      setAuthError('Email akun Google Anda belum terverifikasi.');
      setProfile(null);
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    let snap;
    try {
      snap = await getDoc(userDocRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
    }

    if (snap.exists()) {
      const data = snap.data() as Omit<UserProfile, 'id'>;
      if (!data.aktif) {
        setDeactivated(true);
        setProfile(null);
        return;
      }
      setProfile({ id: snap.id, ...data });
      return;
    }

    const normalizedEmail = user.email.trim().toLowerCase();
    const displayName = sanitizeStr(
      user.displayName || normalizedEmail.split('@')[0] || 'Pengurus',
      FIELD_LIMITS.userNama
    );

    if (normalizedEmail === BOOTSTRAP_ADMIN_EMAIL) {
      const newAdmin: Omit<UserProfile, 'id'> = {
        uid: user.uid,
        email: normalizedEmail,
        nama: displayName,
        role: 'admin',
        aktif: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(userDocRef, newAdmin);
        setProfile({ id: user.uid, ...newAdmin });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`);
      }
      return;
    }

    // Check pre-registered invite by deterministic email ID
    const inviteId = emailToInviteId(normalizedEmail);
    const inviteRef = doc(db, 'user_invites', inviteId);
    try {
      const inviteSnap = await getDoc(inviteRef);
      if (inviteSnap.exists()) {
        const invite = inviteSnap.data();
        if (
          invite.aktif === true &&
          typeof invite.email === 'string' &&
          invite.email.toLowerCase() === normalizedEmail
        ) {
          const newProfile: Omit<UserProfile, 'id'> = {
            uid: user.uid,
            email: normalizedEmail,
            nama: sanitizeStr(String(invite.nama || displayName), FIELD_LIMITS.userNama),
            role: invite.role as UserRole,
            aktif: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userDocRef, newProfile);
          setProfile({ id: user.uid, ...newProfile });
          return;
        }
      }
    } catch {
      // No invite or permission denied on non-existent invite means pending access
    }

    setProfile(null);
    setPendingAccess(true);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setPreviewRole(null);
        setPendingAccess(false);
        setDeactivated(false);
        setAuthReady(true);
        return;
      }

      try {
        await resolveUserProfile(user);
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Gagal memuat profil pengguna.'
        );
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Login dengan Google dibatalkan atau gagal.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setPreviewRole(null);
    await signOut(auth);
  };

  const reloadProfile = async () => {
    if (firebaseUser) {
      await resolveUserProfile(firebaseUser);
    }
  };

  const effectiveRole: UserRole | null =
    profile?.role === 'admin' && previewRole ? previewRole : profile?.role || null;

  const canReadModule = (moduleKey: ModuleKey): boolean => {
    if (!effectiveRole) return false;
    return ROLE_PERMISSIONS[effectiveRole].readModules.includes(moduleKey);
  };

  const canWriteModule = (moduleKey: ModuleKey): boolean => {
    if (!effectiveRole) return false;
    // In preview mode as another role, restrict writes to match that role's permissions
    return ROLE_PERMISSIONS[effectiveRole].writeModules.includes(moduleKey);
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        activeRole: effectiveRole,
        previewRole,
        setPreviewRole,
        pendingAccess,
        deactivated,
        authError,
        signingIn,
        signInWithGoogle,
        signOutUser,
        canReadModule,
        canWriteModule,
        reloadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
