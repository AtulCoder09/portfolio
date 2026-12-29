import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { isSupabaseConfigured } from '../../lib/supabase';
import { SpotlightCard } from '../ui/SpotlightCard';
import { ThemeToggle } from '../ui/ThemeToggle';

interface AdminLoginProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function AdminLogin({ isDark, onToggleTheme }: AdminLoginProps) {
  const { signIn, authError } = useAuth();
  const [email, setEmail] = useState('atulkankal57@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    if (!email.trim() || !password) {
      setFormError('Enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(email, password);
    setSubmitting(false);

    if (error) {
      setFormError(error);
    }
  }

  return (
    <div className="bg-editorial-grid relative flex min-h-screen flex-col items-center justify-center px-4 py-12 text-ink-body">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[420px] bg-[radial-gradient(ellipse_68%_58%_at_50%_-8%,var(--radial-glow),transparent_72%)]"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink-body transition-colors hover:border-accent/60 hover:text-accent-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>

        <SpotlightCard spotlight={false} className="p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 text-accent-text">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-ink">Admin Dashboard Login</h1>
              <p className="mt-0.5 text-xs text-muted">Protected access for Atul Kankal</p>
            </div>
          </div>

          {!isSupabaseConfigured ? (
            <div
              role="status"
              className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200"
            >
              <div className="flex items-start gap-3">
                <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-semibold text-amber-900 dark:text-amber-100">
                    Supabase Not Configured
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-800/90 dark:text-amber-200/90">
                    Add <code className="rounded bg-amber-500/15 px-1 font-mono">VITE_SUPABASE_URL</code>{' '}
                    and{' '}
                    <code className="rounded bg-amber-500/15 px-1 font-mono">
                      VITE_SUPABASE_ANON_KEY
                    </code>{' '}
                    to your <code className="rounded bg-amber-500/15 px-1 font-mono">.env</code>{' '}
                    file, run{' '}
                    <code className="rounded bg-amber-500/15 px-1 font-mono">
                      supabase/schema.sql
                    </code>
                    , and restart the dev server.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="atulkankal57@gmail.com"
                  className="mt-2 w-full rounded-xl border border-line bg-elevated px-4 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                >
                  Password
                </label>
                <div className="relative mt-2">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-line bg-elevated py-2.5 pl-4 pr-11 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition-colors hover:bg-card hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {(formError || authError) ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs leading-relaxed text-rose-800 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{formError || authError}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-btn px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent-btn-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                <span>{submitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent-text" />
            <span>Protected by Supabase Auth &amp; PostgreSQL Row Level Security.</span>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
