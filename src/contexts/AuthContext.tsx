import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile as firebaseUpdateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '@/config/firebase';
import { authService, type UserProfile } from '@/services/authService';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  syncing: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function syncWithRetry(
  fn: () => Promise<UserProfile>,
  maxRetries = 3,
  delayMs = 1000
): Promise<UserProfile> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const syncAttempted = useRef(false);

  const syncUserProfile = useCallback(async (firebaseUser: FirebaseUser) => {
    try {
      setSyncing(true);
      setAuthError(null);
      const userProfile = await syncWithRetry(() =>
        authService.syncUser(firebaseUser.displayName || undefined)
      );
      setProfile(userProfile);
      setAuthError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to sync profile';
      console.error('Failed to sync user profile:', message);
      setAuthError(message);
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        if (!syncAttempted.current) {
          syncAttempted.current = true;
          await syncUserProfile(firebaseUser);
        }
      } else {
        setProfile(null);
        setAuthError(null);
        syncAttempted.current = false;
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [syncUserProfile]);

  const login = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await firebaseUpdateProfile(credential.user, { displayName });
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  }, []);

  const logout = useCallback(async () => {
    await auth.signOut();
    setProfile(null);
    setAuthError(null);
    syncAttempted.current = false;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      syncAttempted.current = false;
      await syncUserProfile(user);
    }
  }, [user, syncUserProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        syncing,
        authError,
        login,
        register,
        loginWithGoogle,
        resetPassword,
        logout,
        refreshProfile,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
