import { Database, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabaseConfigIssue } from '../lib/supabase';

interface EmptyDatabaseStateProps {
  section: string;
  isConfigured: boolean;
  errorMessage?: string | null;
  compact?: boolean;
  onRetry?: () => void;
}

export function EmptyDatabaseState({
  section,
  isConfigured,
  errorMessage,
  compact = false,
  onRetry,
}: EmptyDatabaseStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#F8F9FB] text-center ${
        compact ? 'px-6 py-10' : 'px-8 py-16'
      }`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B1F3A] text-[#D1AA56]">
        <Database className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-serif text-xl font-semibold text-[#0B1F3A]">
        {errorMessage
          ? `Unable to load ${section}`
          : isConfigured
            ? `No ${section} published yet`
            : `${section} will appear once Supabase is connected`}
      </h3>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
        {errorMessage
          ? errorMessage
          : isConfigured
            ? `Sign in as the Head of Department to publish ${section.toLowerCase()} records directly to the database.`
            : supabaseConfigIssue ||
              'Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to connect this section to live PostgreSQL storage.'}
      </p>
      {errorMessage && onRetry ? (
        <div className="mt-6">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#193B68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        !compact && (
          <div className="mt-6">
            <Link
              to="/admin/login"
              className="inline-flex items-center whitespace-nowrap shrink-0 rounded-lg border border-[#0B1F3A]/20 bg-white px-5 py-2.5 text-sm font-medium text-[#0B1F3A] transition-colors hover:border-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A]"
            >
              Go to Admin Login
            </Link>
          </div>
        )
      )}
    </div>
  );
}
