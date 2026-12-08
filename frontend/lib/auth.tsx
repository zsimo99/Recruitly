'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, SIGNED_OUT_EVENT, storage, type User } from './api';

interface AuthContextValue {
  user: User | null;
  /** False until the stored session has been read on the client. */
  ready: boolean;
  signIn(token: string, user: User): void;
  signOut(): void;
  /** Reloads the user (and their company's approval status) from the API. */
  refresh(): Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(storage.user());
    setReady(true);
    const onSignedOut = () => setUser(null);
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  }, []);

  const signIn = useCallback((token: string, u: User) => {
    storage.save(token, u);
    setUser(u);
  }, []);

  const signOut = useCallback(() => {
    storage.clear();
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!storage.token()) return null;
    try {
      const u = await api<User>('/auth/me');
      storage.setUser(u);
      setUser(u);
      return u;
    } catch {
      return storage.user();
    }
  }, []);

  const value = useMemo(() => ({ user, ready, signIn, signOut, refresh }), [user, ready, signIn, signOut, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export const ROLE_LABEL: Record<User['role'], string> = {
  admin: 'Platform admin',
  company: 'Company owner',
  recruiter: 'Recruiter',
  candidate: 'Candidate',
};
