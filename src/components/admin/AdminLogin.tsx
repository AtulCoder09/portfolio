import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Database, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { isSupabaseConfigured } from '../../lib/supabase';

export function AdminLogin() {
  const { signIn, authError } = useAuth();
  const [email, setEmail] = useState('atulkankal57@gmail.com');
  const [password, setPassword] = useState('');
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
    <div className="bg-editorial-grid flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-blue-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Portfolio
        </Link>

        <div className="surface-card rounded-lg p-6 shadow-2xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/35 bg-blue-600/20 text-blue-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Admin Dashboard Login</h1>
              <p className="text-xs text-slate-400">Protected access for Atul Kankal</p>
            </div>
          </div>

          {!isSupabaseConfigured ? (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-200">
              <div className="flex items-start gap-2.5">
                <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <p className="font-semibold">Supabase Not Configured</p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-100/80">
                    Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                    <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to your{' '}
                    <code className="font-mono">.env</code> file, run{' '}
                    <code className="font-mono">supabase/schema.sql</code>, and restart the dev
                    server.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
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
                  className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              {(formError || authError) && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{formError || authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center gap-2 border-t border-blue-500/15 pt-4 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-blue-400" />
            <span>
              Protected by Supabase Auth &amp; PostgreSQL Row Level Security.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
