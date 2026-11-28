import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * The one and only Supabase client for AnimeVerse.
 * Import `supabase` from here — never call createClient() anywhere else.
 *
 * Only the project URL and the publishable (anon) key belong here. Never put a
 * service-role / secret key in frontend code.
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const publishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim();

export const isSupabaseConfigured = Boolean(url && publishableKey);

/*
 * Supabase email links (verify email / reset password) land back on the site
 * with their result in the URL hash. The client removes that hash while it
 * initialises, so we read it once here — at module load, before createClient().
 */
const hashParams = new URLSearchParams(
  typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '',
);

/** True when the page was opened from a password-recovery email link. */
export const openedFromRecoveryLink = hashParams.get('type') === 'recovery';

/** Set when the page was opened from an email link that is invalid or expired. */
export const emailLinkError: string | null = hashParams.get('error')
  ? 'This email link is invalid or has expired. Please request a new one.'
  : null;

/** `null` when the VITE_SUPABASE_* env vars are missing (the UI shows a clear message). */
export const supabase: SupabaseClient | null =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          persistSession: true, // keep the session in localStorage across refreshes
          autoRefreshToken: true,
          detectSessionInUrl: true, // handles email-verification & recovery links
        },
      })
    : null;
