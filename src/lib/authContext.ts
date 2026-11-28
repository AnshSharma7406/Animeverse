import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

export interface AuthContextValue {
  /** Current Supabase session, or null when signed out. */
  session: Session | null;
  user: User | null;
  /** True until the persisted session has been restored (first paint after a refresh). */
  loading: boolean;
  /** True while the user is in a password-recovery session (opened the reset email link). */
  isRecovery: boolean;
  clearRecovery: () => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
