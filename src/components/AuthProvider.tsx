import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, openedFromRecoveryLink } from '../lib/supabase';
import { AuthContext } from '../lib/authContext';
import type { AuthContextValue } from '../lib/authContext';

/**
 * Holds the Supabase auth session for the whole app.
 * Mounted once in main.tsx. It owns the ONLY onAuthStateChange listener.
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  // Without a Supabase client there is nothing to restore, so we are never "loading".
  const [loading, setLoading] = useState<boolean>(supabase !== null);
  const [isRecovery, setIsRecovery] = useState<boolean>(openedFromRecoveryLink);

  useEffect(() => {
    if (!supabase) return;

    // Fires once immediately with the persisted session (INITIAL_SESSION), then on every
    // sign-in / sign-out / token refresh / password recovery. Keep this callback synchronous.
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') setIsRecovery(true);
      if (event === 'SIGNED_OUT') setIsRecovery(false);
      setLoading(false);
    });

    // Cleanup runs on unmount and on StrictMode's dev double-mount, so no duplicate listeners.
    return () => data.subscription.unsubscribe();
  }, []);

  const clearRecovery = useCallback(() => setIsRecovery(false), []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Sign out failed:', error.message);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ session, user: session?.user ?? null, loading, isRecovery, clearRecovery, signOut }),
    [session, loading, isRecovery, clearRecovery, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
