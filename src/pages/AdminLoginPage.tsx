import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isSupabaseConfigured, supabaseConfigIssue } from '../lib/supabase';
import { NoticeBanner } from '../components/NoticeBanner';

export function AdminLoginPage() {
  const { user, isHodAuthorized, loading, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!loading && user && isHodAuthorized) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Enter a valid administrator email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Enter your administrator password.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await signIn(trimmedEmail, password);
      if (error) {
        setErrorMessage(error);
        return;
      }
      navigate('/admin', { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-16rem)] items-center justify-center bg-[#F8F9FB] px-6 py-16">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#D1AA56]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-[#0B1F3A]">
          Admin Login
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Authorized access for the Head of Department (CSE), JMIT Radaur. Public registration is
          disabled.
        </p>

        {!isSupabaseConfigured && (
          <div className="mt-6">
            <NoticeBanner
              notice={{
                type: 'info',
                text:
                  supabaseConfigIssue ||
                  'Supabase is not connected yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment.',
              }}
            />
          </div>
        )}

        {errorMessage && (
          <div className="mt-6">
            <NoticeBanner
              notice={{ type: 'error', text: errorMessage }}
              onDismiss={() => setErrorMessage(null)}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-[#0B1F3A]"
            >
              HOD Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="hod.cse@jmit.ac.in"
              disabled={submitting}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-[#0B1F3A]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              disabled={submitting}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 disabled:bg-slate-50"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#193B68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B88B32] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
          </button>
        </form>

        <p className="mt-6 border-t border-slate-100 pt-5 text-xs leading-relaxed text-slate-500">
          Need administrator credentials? Provision the single HOD account in your Supabase project
          under Authentication &rarr; Users.
        </p>
      </div>
    </div>
  );
}
