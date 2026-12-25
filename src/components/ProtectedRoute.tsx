import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isHodAuthorized, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6">
        <Loader2 className="h-6 w-6 animate-spin text-[#0B1F3A]" aria-hidden="true" />
        <p className="text-sm text-slate-600">Verifying administrator session...</p>
      </div>
    );
  }

  if (!user || !isHodAuthorized) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
