import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { AuthError } from '@supabase/supabase-js';
import { LogIn, Eye, EyeOff, Sparkles, LoaderCircle, Mail, KeyRound, CircleAlert, CircleCheck } from 'lucide-react';
import { supabase, isSupabaseConfigured, emailLinkError } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

type View = 'signin' | 'signup' | 'forgot' | 'reset';

const INPUT_CLASS =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm outline-none focus:border-purple-400/60 transition-colors disabled:opacity-60';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

const COPY: Record<View, { title: string; subtitle: string; button: string }> = {
  signin: { title: 'Welcome Back', subtitle: 'Sign in to your account', button: 'Sign In' },
  signup: { title: 'Join AnimeVerse', subtitle: 'Start your anime journey today', button: 'Create Account' },
  forgot: { title: 'Reset Password', subtitle: "We'll email you a link to reset it", button: 'Send Reset Link' },
  reset: { title: 'Set New Password', subtitle: 'Choose a new password for your account', button: 'Update Password' },
};

/** Turn Supabase auth errors into messages a person can act on. */
function friendlyError(err: AuthError): string {
  switch (err.code) {
    case 'invalid_credentials':
      return 'Incorrect email or password. Please try again.';
    case 'email_not_confirmed':
      return 'Your email address is not verified yet. Please click the verification link we emailed you, then sign in.';
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with this email already exists. Try signing in, or use "Forgot password?".';
    case 'weak_password':
      return `That password is too weak. Please choose a stronger one (at least ${MIN_PASSWORD_LENGTH} characters).`;
    case 'same_password':
      return 'Your new password must be different from your current one.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'signup_disabled':
      return 'Sign ups are currently disabled.';
    case 'session_not_found':
      return 'Your reset link has expired. Please request a new one.';
    default:
      break;
  }
  if (/failed to fetch|network|load failed/i.test(err.message)) {
    return "Can't reach the server. Please check your connection and try again.";
  }
  return err.message || 'Something went wrong. Please try again.';
}

/** Where to go after login: the page the visitor came from (if any), otherwise home. */
function intendedPath(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  let path: string | undefined;
  if (typeof from === 'string') {
    path = from;
  } else if (from && typeof from === 'object' && 'pathname' in from) {
    const f = from as { pathname: string; search?: string; hash?: string };
    path = `${f.pathname}${f.search ?? ''}${f.hash ?? ''}`;
  }
  return path && path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/login') ? path : '/';
}

const Login: React.FC = () => {
  const [showPass, setShowPass] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [error, setError] = useState<string | null>(emailLinkError);
  const [notice, setNotice] = useState<string | null>(null);
  const redirectTimer = useRef<number | undefined>(undefined);

  const { user, loading, isRecovery, clearRecovery } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = intendedPath(location.state);

  // Opening the password-recovery email link always shows the "new password" form.
  const view: View = isRecovery ? 'reset' : mode;
  const copy = COPY[view];
  const isSignUp = view === 'signup';
  const disabled = busy || resetDone || !isSupabaseConfigured || (view === 'reset' && loading);

  useEffect(() => () => window.clearTimeout(redirectTimer.current), []);

  // Already signed in (e.g. just verified their email, or revisiting /login): go to the intended page.
  if (!loading && user && !isRecovery) {
    return <Navigate to={destination} replace />;
  }

  const switchView = (next: 'signin' | 'signup' | 'forgot') => {
    setMode(next);
    setError(null);
    setNotice(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (disabled) return;
    setError(null);
    setNotice(null);

    if (!supabase) {
      setError('Authentication is not configured yet.');
      return;
    }

    const cleanEmail = email.trim();
    const cleanName = username.trim();

    // ---- Client-side validation ----
    if (view === 'signup') {
      if (cleanName.length < 3 || cleanName.length > 30) {
        return setError('Username must be between 3 and 30 characters.');
      }
    }
    if (view !== 'reset' && !EMAIL_PATTERN.test(cleanEmail)) {
      return setError('Please enter a valid email address.');
    }
    if (view !== 'forgot') {
      if (!password) return setError(view === 'reset' ? 'Please enter a new password.' : 'Please enter your password.');
      if ((view === 'signup' || view === 'reset') && password.length < MIN_PASSWORD_LENGTH) {
        return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      }
      if ((view === 'signup' || view === 'reset') && password !== confirmPassword) {
        return setError('Passwords do not match.');
      }
    }

    setBusy(true);
    try {
      if (view === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (err) return setError(friendlyError(err));
        navigate(destination, { replace: true });
      } else if (view === 'signup') {
        const { data, error: err } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { username: cleanName }, // stored in user_metadata
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });
        if (err) return setError(friendlyError(err));

        // With email confirmation on, Supabase answers "success" for an already-registered
        // address but returns a user with no identities (it does this to avoid leaking accounts).
        if (data.user && data.user.identities?.length === 0) {
          return setError('An account with this email already exists. Try signing in, or use "Forgot password?".');
        }

        // Trigger the AnimeVerse welcome-email workflow only after Supabase
        // confirms that this signup created a real user. The Edge Function
        // keeps the n8n Header Auth secret server-side (never in VITE env).
        if (data.user) {
          const { error: welcomeError } = await supabase.functions.invoke('animeverse-welcome', {
            body: {
              userId: data.user.id,
              email: cleanEmail,
              username: cleanName,
            },
          });
          if (welcomeError) {
            // Don't undo a successful signup if the email automation is
            // temporarily unavailable; log it for troubleshooting.
            console.warn('AnimeVerse welcome-email trigger failed:', welcomeError.message);
          }
        }

        if (data.session) {
          // Email confirmation is switched off in Supabase: the user is already signed in.
          navigate(destination, { replace: true });
        } else {
          switchView('signin');
          setNotice(
            `Almost there! We've sent a verification link to ${cleanEmail}. Please verify your email, then sign in.`,
          );
        }
      } else if (view === 'forgot') {
        const { error: err } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/login`,
        });
        if (err) return setError(friendlyError(err));
        // Same message whether or not the address has an account (no account enumeration).
        setNotice(`If an account exists for ${cleanEmail}, a password reset link is on its way. Check your inbox.`);
      } else {
        if (!user) return setError('Your reset link has expired. Please request a new one.');
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) return setError(friendlyError(err));
        setResetDone(true);
        setNotice('Password updated! Taking you back to AnimeVerse…');
        redirectTimer.current = window.setTimeout(() => {
          clearRecovery();
          navigate(destination, { replace: true });
        }, 1500);
      }
    } catch (err) {
      console.error('Auth request failed:', err);
      setError("Can't reach the server. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const SubmitIcon = view === 'forgot' ? Mail : view === 'reset' ? KeyRound : LogIn;

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center mx-auto mb-4 glow-purple">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">{copy.title}</h1>
          <p className="text-white/40 text-sm mt-1">{copy.subtitle}</p>
        </div>

        {/* Form card */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {!isSupabaseConfigured && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200"
              >
                <CircleAlert className="w-4 h-4 mt-px shrink-0" />
                <span>
                  Sign in isn't set up yet. Add <code>VITE_SUPABASE_URL</code> and{' '}
                  <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code> and restart the dev server.
                </span>
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
              >
                <CircleAlert className="w-4 h-4 mt-px shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-200"
              >
                <CircleCheck className="w-4 h-4 mt-px shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {isSignUp && (
              <div>
                <label htmlFor="auth-username" className="text-white/60 text-xs mb-1.5 block">Username</label>
                <input
                  id="auth-username"
                  type="text"
                  placeholder="animefan123"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  disabled={disabled}
                  className={INPUT_CLASS}
                />
              </div>
            )}
            {view !== 'reset' && (
              <div>
                <label htmlFor="auth-email" className="text-white/60 text-xs mb-1.5 block">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={disabled}
                  className={INPUT_CLASS}
                />
              </div>
            )}
            {view !== 'forgot' && (
              <div>
                <label htmlFor="auth-password" className="text-white/60 text-xs mb-1.5 block">
                  {view === 'reset' ? 'New Password' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={view === 'signin' ? 'current-password' : 'new-password'}
                    disabled={disabled}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {view === 'signin' && (
                  <div className="text-right mt-2">
                    <button
                      type="button"
                      onClick={() => switchView('forgot')}
                      className="text-fuchsia-400 text-xs hover:text-fuchsia-300 transition-colors font-medium"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>
            )}
            {(isSignUp || view === 'reset') && (
              <div>
                <label htmlFor="auth-confirm" className="text-white/60 text-xs mb-1.5 block">Confirm Password</label>
                <input
                  id="auth-confirm"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  disabled={disabled}
                  className={INPUT_CLASS}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={disabled}
              className="btn-primary w-full text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {busy ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <SubmitIcon className="w-4 h-4" />}
              {copy.button}
            </button>
          </form>

          {view !== 'reset' && (
            <div className="text-center mt-5">
              {view === 'forgot' ? (
                <>
                  <span className="text-white/40 text-xs">Remembered it? </span>
                  <button
                    type="button"
                    onClick={() => switchView('signin')}
                    className="text-fuchsia-400 text-xs hover:text-fuchsia-300 transition-colors font-medium"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  <span className="text-white/40 text-xs">
                    {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                  </span>
                  <button
                    type="button"
                    onClick={() => switchView(isSignUp ? 'signin' : 'signup')}
                    className="text-fuchsia-400 text-xs hover:text-fuchsia-300 transition-colors font-medium"
                  >
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-white/25 text-xs mt-6">
          By continuing, you agree to AnimeVerse's Terms of Service
        </p>
      </motion.div>
    </main>
  );
};

export default Login;
